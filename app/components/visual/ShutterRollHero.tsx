"use client";

import "../../shutter-roll.css";
import Link from "next/link";
import Image from "next/image";
import type { CSSProperties } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import type { EditorialConfig, HomeSectionConfig } from "../../../shared/config";
import type { CarouselImage } from "../../lib/portfolio";
import { satelliteSheetMedia } from "../../lib/album-artwork";
import { homeSectionAttributes } from "../../sections/home/section-attributes";
import { ResponsivePhoto } from "../ResponsivePhoto";
import type { CinemaHeroImage } from "./CollagePrint";
import { rollTiming } from "./shutter-roll-timeline";
import { ROLL_TARGET, useShutterRoll } from "./useShutterRoll";

// The original ZIP's tabletop coordinates; widths use max(W,H*1.2)/100.
const PRINTS = [
  {x:12.5,y:22,w:9.7,r:16,d:.6},{x:25.8,y:9.2,w:6.2,r:-3,d:.3},
  {x:37.9,y:17,w:7.6,r:16,d:.5},{x:52.6,y:12.2,w:6.9,r:-9,d:.4},
  {x:30.1,y:35.3,w:7.6,r:-12,d:.7},{x:11.6,y:45.2,w:9.7,r:7,d:.8},
  {x:62,y:42.8,w:8.1,r:-12,d:.7},{x:81.4,y:20.4,w:8.1,r:11,d:.5},
  {x:92.4,y:39.4,w:7.1,r:6,d:.6},{x:81.1,y:51.6,w:9.7,r:-15,d:.9},
  {x:45,y:51,w:6.6,r:9,d:.45},
];
function titleHalves(title:string) {
  const words=title.split(/\s+/); let index=1;
  for(let i=1;i<words.length;i++) if(Math.abs(words.slice(0,i).join(" ").length-words.slice(i).join(" ").length)<Math.abs(words.slice(0,index).join(" ").length-words.slice(index).join(" ").length)) index=i;
  return [words.slice(0,index).join(" "),words.slice(index).join(" ")];
}
function RollPrint({image,decorative=true,sheetMedia}:{image:CinemaHeroImage;decorative?:boolean;sheetMedia?:string}) {
  return <div className="roll-print"><ResponsivePhoto src={image.src} alt={decorative ? "":image.alt} width={image.width} height={image.height}
    decorative={decorative} sheetMedia={decorative ? sheetMedia:undefined}
    sizes={decorative ? "(max-width:767px) 28vw, 12vw":"100vw"} priority={!decorative} fallbackClassName="roll-photo-fallback"/></div>;
}
export function ShutterRollHero({copy,section,hero,images,afterCopy}:{
  copy:EditorialConfig["home"]["hero"];section:HomeSectionConfig;hero:CinemaHeroImage;images:readonly CarouselImage[];afterCopy?:EditorialConfig["home"]["featured"];
}) {
  const seen=new Set([hero.src]);
  const photographs=images.filter(image=>{if(seen.has(image.src))return false;seen.add(image.src);return true;});
  const heroEntry=images.find(image=>image.src===hero.src);
  const seenAlbums=new Set(heroEntry?.albumSlug ? [heroEntry.albumSlug]:[]);
  const choices=photographs.filter(image=>{const key=image.albumSlug||image.id;if(seenAlbums.has(key))return false;seenAlbums.add(key);return true;}).slice(0,3);
  const collections=[{...hero,title:heroEntry?.albumTitle||copy.primaryCta,category:heroEntry?.category||copy.eyebrow,href:heroEntry?.albumSlug ? `/ensaios/${heroEntry.albumSlug}`:"/portfolio"},
    ...choices.map(image=>({...image,width:image.width||1200,height:image.height||1600,title:image.albumTitle,category:image.category,href:image.albumSlug ? `/ensaios/${image.albumSlug}`:"/portfolio"}))];
  const {root,stock,interactive}=useShutterRoll(collections.length);
  const timing=rollTiming(collections.length),selected=collections[Math.max(0,stock)],last=collections[collections.length-1];
  const jump=(index:number)=>{
    const el=root.current,track=el?.querySelector<HTMLElement>('[data-roll="track"]'),stage=el?.querySelector<HTMLElement>('[data-roll="stage"]');
    if(!track||!stage)return;
    if(el?.dataset.static==="true"){el.querySelector<HTMLElement>(".roll-collection-list")?.scrollIntoView({behavior:"instant"});return;}
    scrollTo({top:scrollY+track.getBoundingClientRect().top+(timing.foldTo+Math.max(0,Math.min(collections.length-1,index))+.35)*stage.clientHeight,behavior:"smooth"});
  };
  const featured=afterCopy||{title:copy.primaryCta,accent:copy.secondaryCta,body:copy.body};
  return <section ref={root} className="punctum-roll cinema-home" aria-label={copy.eyebrow} {...homeSectionAttributes(section)} style={{"--roll-screens":timing.screens} as CSSProperties}>
    <div className="roll-track" data-roll="track"><div className="roll-stage" data-roll="stage">
      <div className={`roll-background roll-background-${Math.max(0,stock)}`}/>
      <div className="roll-table"><div className="roll-layer" data-roll="far" aria-hidden="true">
        <div className="roll-tablecloth"><svg className="roll-grain" aria-hidden="true" width="100%" height="100%"><filter id={`roll-grain-${section.id}`}><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="100%" height="100%" filter={`url(#roll-grain-${section.id})`}/></svg></div>
        {photographs.slice(0,PRINTS.length).map((image,index)=>{const p=PRINTS[index];return <div key={image.id} className={`roll-drop${p.y>44 ? " roll-low":""}`} data-roll-photo={image.id} data-roll-depth={p.d}
          style={{left:`${p.x}%`,top:`${p.y}%`,width:`calc(var(--roll-u) * ${p.w})`,"--print-rotation":`${p.r}deg`} as CSSProperties}>
          <RollPrint image={{...image,width:image.width||900,height:image.height||1200}} sheetMedia={satelliteSheetMedia(image.width,image.height)}/></div>;})}
        <div className="roll-camera" data-roll-depth=".5"><span className="roll-camera-label">PUNCTUM</span><i className="roll-camera-flash"/><i className="roll-camera-lens"/><i className="roll-camera-grip"/></div>
        <div className="roll-canister roll-canister-one" data-roll-depth=".6"/><div className="roll-canister roll-canister-two" data-roll-depth=".7"/>
      </div><div className="roll-layer roll-near"><div className="roll-target-slot" data-roll="target" style={{left:`${ROLL_TARGET.x}%`,top:`${ROLL_TARGET.y}%`,width:`calc(var(--roll-u) * ${ROLL_TARGET.w})`}}>
        <div data-roll="target-print"><RollPrint image={hero} decorative={false}/></div>
      </div></div></div>
      <div className="roll-intro">
      <div className="roll-hero-copy" data-roll="copy"><h1 className="roll-headline"><span>{copy.title}</span><span>{copy.accent}</span></h1></div>
      <div className="roll-card-wrap" data-roll="card"><div className="roll-card"><p>{copy.body}</p>
        <Link href="/portfolio" className="roll-button">{copy.primaryCta}<ArrowUpRight size={16}/></Link>
        <a className="roll-skip" href={`#after-${section.id}`}>Ver fotografias<ArrowDown size={15}/></a>
      </div></div>
      </div>
      <div className="roll-bleed" data-roll="bleed" aria-hidden="true"><Image src={hero.src} alt="" width={hero.width} height={hero.height} unoptimized sizes="100vw"/></div>
      <div className="roll-films" data-active={stock>=0 ? "true":"false"} data-interactive={interactive ? "true":"false"}>
        {collections.map((collection,index)=>{const halves=titleHalves(collection.title);return <div key={collection.href+index} className={`roll-words${index===stock ? " roll-is":""}${index<stock ? " roll-gone":""}`} aria-hidden="true"><span className="roll-word roll-word-left">{halves[0]}</span><span className="roll-word roll-word-right">{halves[1]}</span></div>;})}
        <div className="roll-phone" data-roll="phone" aria-hidden={!interactive||undefined} inert={!interactive||undefined}><div className="roll-notch"/>
          <div className="roll-screen"><div className="roll-phone-top"><span>PUNCTUM PICTURE</span><span>{String(Math.max(0,stock)+1).padStart(2,"0")}</span></div>
            <div className="roll-shot" data-roll="shot">{collections.map((collection,index)=><div key={index} className={`roll-phone-photo${index===Math.max(0,stock) ? " roll-is":""}`} aria-hidden="true"><Image src={collection.src} alt="" width={collection.width} height={collection.height} unoptimized sizes="(max-width:767px) 55vw, 32vw" loading={index===0 ? "eager":"lazy"}/></div>)}</div>
            <p className="roll-phone-category">{selected.category}</p><Link href={selected.href} className="roll-phone-open">{selected.title}<ArrowUpRight size={16}/></Link>
            <div className="roll-phone-bottom" aria-hidden="true"><i/><b/><i/></div>
          </div>
        </div>
        <p className="roll-note">{selected.category}</p>
        <div className="roll-picker" aria-hidden={!interactive||undefined} inert={!interactive||undefined}>
          <button type="button" onClick={()=>jump(Math.max(0,stock)-1)} disabled={stock<=0} aria-label="Ensaio anterior"><ArrowLeft size={16}/></button>
          <span>{String(Math.max(0,stock)+1).padStart(2,"0")} / {String(collections.length).padStart(2,"0")}<b>{selected.title}</b></span>
          <button type="button" onClick={()=>jump(stock+1)} disabled={stock>=collections.length-1} aria-label="Próximo ensaio"><ArrowRight size={16}/></button>
        </div>
      </div>
    </div></div>
    <section className="roll-night" data-roll="paper" aria-labelledby={`roll-collection-${section.id}`}>
      <div className="roll-paper-edge" aria-hidden="true"/><div className="roll-eject" data-roll="eject" aria-hidden="true"><RollPrint image={last}/></div>
      <div className="roll-night-copy"><h2 id={`roll-collection-${section.id}`}><span>{featured.title}</span><span>{featured.accent}</span></h2><p>{featured.body}</p>
        <Link href="/portfolio" className="roll-button">{copy.primaryCta}<ArrowUpRight size={16}/></Link><Link href="/arquivo" className="roll-archive">{copy.secondaryCta}</Link>
      </div>
      <div className="roll-cluster"><div className="roll-landing" data-roll="landing"><RollPrint image={last}/></div>
        <div className="roll-contact-sheet" aria-hidden="true">{photographs.slice(0,6).map(image=><Image key={image.id} src={image.src} alt="" width={image.width||600} height={image.height||800} unoptimized sizes="10vw" loading="lazy"/>)}<span>PUNCTUM<br/>PICTURE</span></div>
        <nav className="roll-collection-list" aria-label="Ensaios apresentados">{collections.map((collection,index)=><Link key={collection.href+index} href={collection.href}><span>{String(index+1).padStart(2,"0")}</span>{collection.title}<ArrowUpRight size={14}/></Link>)}</nav>
      </div>
    </section>
    <div id={`after-${section.id}`} className="roll-end" tabIndex={-1}/>
    <noscript><style>{'.punctum-roll .roll-track{height:auto!important}.punctum-roll .roll-stage{position:relative!important}.punctum-roll .roll-night{margin-top:0!important}.punctum-roll .roll-films,.punctum-roll .roll-eject{display:none!important}.punctum-roll .roll-landing{opacity:1!important}'}</style></noscript>
  </section>;
}
