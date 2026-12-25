import { useMemo } from 'react'
import { CanvasView } from '../canvas/CanvasView'
import { dist, type Scan } from './types.ts'

export function PhotoView({scan}: {scan: Scan}) {
  const {photo,shapes} = scan
  const bitmap=useMemo(()=>{
    const canvas=document.createElement('canvas')
    canvas.width=photo.width
    canvas.height=photo.height
    canvas.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(photo.data),photo.width,photo.height),0,0)
    return canvas
  },[photo])
  return <div className="photo"><div className="picture" style={{width:Math.min(100,100*photo.width/photo.height/1.8)+"%"}}>
    <CanvasView width={photo.width} height={photo.height} label="Ảnh với đường viền các hình đã nhận diện"
      paint={ctx=>{
        ctx.drawImage(bitmap,0,0)
        ctx.lineWidth=Math.max(photo.width,photo.height)/180
        ctx.lineJoin='round'
        for(const {kind,points} of shapes) {
          const [a,b]=points
          ctx.strokeStyle=kind==='ball'?'#f97316':'#0781ee'
          ctx.beginPath()
          if(kind==='ball') ctx.arc(a.x,a.y,dist(a,b),0,2*Math.PI)
          else {
            for(const p of points) ctx.lineTo(p.x,p.y)
            ctx.closePath()
          }
          ctx.fillStyle=ctx.strokeStyle+'32'
          ctx.fill()
          ctx.stroke()
        }
      }}/>
  </div></div>
}
