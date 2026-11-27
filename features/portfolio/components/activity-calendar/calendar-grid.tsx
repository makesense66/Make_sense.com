import { arrow, autoUpdate, flip, FloatingArrow, hide, offset, shift, useFloating } from "@floating-ui/react"
import { cloneElement, useEffect, useId, useImperativeHandle, useLayoutEffect, useRef, useState, type Ref } from "react"
import { createPortal } from "react-dom"
import { ActivityCalendar as CalendarHeatmap } from "react-activity-calendar"

import type { ActivityRecord } from "../../types/activity-calendar"
import { buildCalendarActivities, formatActivityDate } from "./calendar-utils"
import styles from "./activity-calendar.module.css"

type CalendarGridProps = {
  year: number
  records: ActivityRecord[]
  selectedDate: string | null
  onSelectDate: (date: string) => void
}

// 颜色引用整站变量，切换网站主题时同步变化。
const COLORS = [7, 14, 21, 28, 35].map(
  (opacity) => "color-mix(in oklab, var(--foreground) " + opacity + "%, transparent)"
)

type TooltipTarget = { element: SVGRectElement; text: string }
type TooltipHandle = { show: (target: TooltipTarget | null) => void }

// Only this component updates on hover/focus; the year's date grid does not rerender.
function SharedCalendarTooltip({ tooltipRef, id }: { tooltipRef: Ref<TooltipHandle>; id: string }) {
  const [target, setTarget] = useState<TooltipTarget | null>(null)
  const [arrowElement, setArrowElement] = useState<SVGSVGElement | null>(null)
  const { refs: { setReference, setFloating }, context, floatingStyles, middlewareData, isPositioned } = useFloating<SVGRectElement>({
    open: target !== null,
    placement: "top",
    strategy: "fixed",
    middleware: [offset(10), flip(), shift({ padding: 8 }), arrow({ element: arrowElement }), hide()],
    whileElementsMounted: autoUpdate,
  })

  useImperativeHandle(tooltipRef, () => ({
    show: (nextTarget) => {
      setReference(nextTarget?.element ?? null)
      setTarget(nextTarget)
    },
  }), [setReference])

  useLayoutEffect(() => {
    if (!target) return
    const { element } = target
    const previousDescription = element.getAttribute("aria-describedby")
    element.setAttribute("aria-describedby", [previousDescription, id].filter(Boolean).join(" "))
    return () => {
      if (previousDescription === null) element.removeAttribute("aria-describedby")
      else element.setAttribute("aria-describedby", previousDescription)
    }
  }, [target, id])

  return target ? createPortal(
    <div
      ref={setFloating}
      id={id}
      role="tooltip"
      className={styles.tooltip}
      style={{
        ...floatingStyles,
        visibility: isPositioned && !middlewareData.hide?.referenceHidden ? "visible" : "hidden",
      }}
    >
      {target.text}
      <FloatingArrow ref={setArrowElement} context={context} className={styles.tooltipArrow} />
    </div>,
    document.body
  ) : null
}

export function CalendarGrid({ year, records, selectedDate, onSelectDate }: CalendarGridProps) {
  const calendarRef = useRef<HTMLElement>(null)
  const tooltipRef = useRef<TooltipHandle>(null)
  const tooltipId = useId()
  const targets = useRef<{ hover: TooltipTarget | null; focus: TooltipTarget | null }>({ hover: null, focus: null })

  function updateTooltip(source: "hover" | "focus", target: TooltipTarget | null) {
    targets.current[source] = target
    tooltipRef.current?.show(target ?? targets.current.hover ?? targets.current.focus)
  }
  const data = buildCalendarActivities(year, records)

  useEffect(() => {
    const area = calendarRef.current?.querySelector<HTMLElement>(".react-activity-calendar__scroll-container")
    const selected = area?.querySelector<SVGRectElement>('[data-selected="true"]')
    if (!area || !selected) return
    // SVG 方格位于不同的周分组内，使用实际坐标定位；只移动日历内部。
    const bounds = selected.getBoundingClientRect()
    area.scrollLeft += bounds.left - area.getBoundingClientRect().left - (area.clientWidth - bounds.width) / 2
  }, [selectedDate, year])

  return (
    <>
      <CalendarHeatmap
        ref={calendarRef}
        className={styles.calendar}
        data={data}
        blockSize={10}
        blockMargin={3}
        blockRadius={2}
        fontSize={11}
        colorScheme="light"
        theme={{ light: COLORS, dark: COLORS }}
        labels={{
          months: ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"],
          weekdays: ["日", "一", "二", "三", "四", "五", "六"],
        }}
        showWeekdayLabels={["mon", "wed", "fri"]}
        showTotalCount={false}
        showColorLegend={false}
        tooltips={{}}
        renderBlock={(block, activity) => (
          <g>
            {cloneElement(block, {
              className: styles.cell,
              role: "button",
              tabIndex: 0,
              "aria-label": formatActivityDate(activity.date) + "，" + activity.count + " 条记录",
              "aria-pressed": activity.date === selectedDate,
              "aria-controls": "activity-day-details",
              ...{ "data-selected": activity.date === selectedDate },
              onMouseEnter: (event) => updateTooltip("hover", {
                element: event.currentTarget,
                text: formatActivityDate(activity.date) + "，" + activity.count + " 条记录",
              }),
              onMouseLeave: () => updateTooltip("hover", null),
              onFocus: (event) => updateTooltip("focus", {
                element: event.currentTarget,
                text: formatActivityDate(activity.date) + "，" + activity.count + " 条记录",
              }),
              onBlur: () => updateTooltip("focus", null),
              onClick: () => onSelectDate(activity.date),
              onKeyDown: (event) => {
                if (event.key === "Escape") {
                  targets.current = { hover: null, focus: null }
                  tooltipRef.current?.show(null)
                }
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault()
                  onSelectDate(activity.date)
                }
              },
              style: { ...block.props.style, stroke: "var(--line)" },
            })}
          </g>
        )}
      />
      <SharedCalendarTooltip tooltipRef={tooltipRef} id={tooltipId} />
    </>
  )
}
