import { YodaliMarkIsometric } from "./yodali-mark-isometric"
import { HandwrittenArrow, HandwrittenNote } from "./handwritten-note"

export function ProfileHeader(){
    return(
        <div className="grid grid-cols-[auto_1fr] grid-rows-[1fr_auto]">
            <figure>
                <YodaliMarkIsometric />

                <HandwrittenNote>

                    <HandwrittenArrow />

                    <span>
                        follows your cursor
                        <span></span>
                        click for a sound
                    </span>
                </HandwrittenNote>

                <figcaption>
                    Fig 1.
                </figcaption>
            </figure>
        </div>
    )
}