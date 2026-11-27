export function cn(...v:Array<string|false|null|undefined>){return v.filter(Boolean).join(" ")}
export function slugify(value:string){return value.toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,48)}
