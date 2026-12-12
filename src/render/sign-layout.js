// Square texels and uniform font fitting for physical wayfinding boards.
export function signRaster(w,h,height=192){
 if(!(w>0&&h>0&&height>0))throw new RangeError('Sign dimensions must be positive');
 return {width:Math.max(1,Math.round(height*w/h)),height};
}
export function signLine(ctx,text,x,y,maxWidth,px,font,ink){
 ctx.font='600 '+px+'px '+font;
 const ratio=Math.min(1,maxWidth/Math.max(1,ctx.measureText(text).width));
 ctx.font='600 '+Math.max(1,Math.floor(px*ratio))+'px '+font;
 ctx.fillStyle=ink;ctx.fillText(text,x,y);
}
