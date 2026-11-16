import axios from "axios"

let audioContext:AudioContext | null=null

const bufferCache = new Map<string,Promise<AudioBuffer>>()

export function getAudioContext(): AudioContext {
    if(!audioContext){
        audioContext = new AudioContext()
    }
    return audioContext
}

export function fetchAndDecodeAudio(url:string):Promise<AudioBuffer>{
    const cached = bufferCache.get(url)
    if(cached) return cached

    const ctx = getAudioContext()

    const promise = axios
        .get<ArrayBuffer>(url,{
            responseType:"arraybuffer",
        })
        .then((res)=>ctx.decodeAudioData(res.data))
        .catch((err)=>{
            bufferCache.delete(url)
            throw err
        })
    bufferCache.set(url,promise)
    return promise
}