// Read-only local showcase. Uses sample templates only and never connects to PostgreSQL.
import express from 'express'
import * as R from './src/shared/templateRegistry.ts'
import path from 'node:path'
const app=express()
app.disable('x-powered-by')
app.use((_,res,next)=>{res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('X-Frame-Options','DENY');res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');res.setHeader('X-Robots-Tag','noindex, nofollow');next()})
const data=[
 ['365-days-and-you','365 Days & You','days-and-you-365','An 8-chapter midnight-to-sunrise New Year & love keepsake with wax-sealed envelopes, scratch promises, lantern lake & up to 12 Polaroids.','midnightDrive',['new-year','anniversary','long-distance','just-because'],R.DEFAULT_DAYS_AND_YOU_CONTENT,R.SAMPLE_PHOTOS.midnightDrive,R.DEFAULT_DAYS_AND_YOU_THEME,['Vintage','Romantic','Midnight','Scrapbook','Cinematic'],['Love letters','Photo galleries','Music','Secret messages','Scratch cards'],true],
 ['a-birthday-scrapbook','A Birthday Scrapbook','birthday-scrapbook','An 8-slide pink handmade birthday scrapbook with petals, interactive cake, lightbox & music box.','birthdayCake',['birthday','just-because','friendship'],R.DEFAULT_BIRTHDAY_SCRAPBOOK_CONTENT,'/tpl-assets/birthday-scrapbook/birthday-collage.jpg',R.DEFAULT_BIRTHDAY_SCRAPBOOK_THEME,['Vintage','Romantic','Scrapbook','Cute','Pastel'],['Love letters','Photo galleries','Music','Interactive cake','Secret messages'],true],
]
const templates=data.map(([slug,name,rendererKey,tagline,image,occasionTags,defaultContent,customThumb,customTheme,customAesthetic,customInteractions,customNew],i)=>({
 id:i+1,slug,name,rendererKey,tagline,description:tagline,thumbnailUrl:customThumb||R.SAMPLE_PHOTOS[image],occasionTags,defaultContent,defaultTheme:customTheme||R.DEFAULT_THEME,status:'published',isFeatured:true,isNew:Boolean(customNew),version:'1',photoMin:1,photoMax:12,supportsMusic:true,supportsVoice:true,relationshipTags:['partner','girlfriend','boyfriend','best-friend','crush','family','someone-i-miss','someone-special','myself'],aestheticTags:customAesthetic||['Scrapbook'],interactionTags:customInteractions||['Photo galleries','Music'],eligiblePlanSlugs:R.SEED_PRICING_PLANS.map(p=>p.slug),startingPriceInr:R.SEED_PRICING_PLANS[0].priceInr
}))
app.get('/api/catalog',(_,res)=>res.json({templates}))
app.get('/api/publications/sample',(_,res)=>res.json({rendererKey:templates[1].rendererKey,content:templates[1].defaultContent,theme:templates[1].defaultTheme}))
app.post('/api/analytics',(_,res)=>res.sendStatus(204))
app.use('/api',(_,res)=>res.status(404).json({error:'This action needs the connected app.'}))
app.use(express.static('dist',{setHeaders(res,filePath){if(filePath.endsWith('.html'))res.setHeader('Cache-Control','no-store')}}))
app.get(/.*/,(_,res)=>{res.setHeader('Cache-Control','no-store');res.sendFile(path.resolve('dist/index.html'))})
app.listen(8755,'127.0.0.1',()=>console.log('Local sample preview at http://127.0.0.1:8755/'))
