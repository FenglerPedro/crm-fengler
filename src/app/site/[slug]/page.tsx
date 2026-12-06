"use client";
import { FormEvent, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type PublicSite = {
 tenant:{id:string;name:string;slug:string;segment:string;primary_color:string};
 site:Record<string,string>;
 properties:Array<{id:string;title:string;description:string|null;price:number;property_type:string;transaction_type:string;bedrooms:number;bathrooms:number;area_m2:number|null;city:string|null;neighborhood:string|null;cover_image:string|null}>;
 catalog:Array<{id:string;name:string;description:string|null;item_type:string;price:number|null;images:string[];attributes:Record<string,unknown>}>;
};
const money=(value:number)=>new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL",maximumFractionDigits:0}).format(value||0);
export default function PublicBusinessSite(){
 const params=useParams<{slug:string}>();
 const slug=params.slug;
 const [site,setSite]=useState<PublicSite|null>(null);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState("");
 const [sending,setSending]=useState(false);
 const [sent,setSent]=useState(false);
 useEffect(()=>{let alive=true;(async()=>{try{const {data,error}=await createClient().rpc("get_public_site",{p_slug:slug});if(error)throw error;if(!data)throw new Error("Este site ainda não está publicado.");if(alive)setSite(data as PublicSite);}catch(e){if(alive)setError(e instanceof Error?e.message:"Não foi possível carregar o site.");}finally{if(alive)setLoading(false);}})();return()=>{alive=false;};},[slug]);
 const submit=async(e:FormEvent<HTMLFormElement>)=>{e.preventDefault();if(!site)return;setSending(true);setError("");const form=e.currentTarget;const fd=new FormData(form);try{const {error}=await createClient().rpc("submit_public_site_lead",{p_slug:slug,p_name:String(fd.get("name")),p_email:String(fd.get("email")||""),p_phone:String(fd.get("phone")||""),p_message:String(fd.get("message")||"")});if(error)throw error;setSent(true);form.reset();}catch(e){setError(e instanceof Error?e.message:"Não foi possível enviar sua mensagem.");}finally{setSending(false);}};
 if(loading)return <main className="public-loading">Carregando site...</main>;
 if(!site)return <main className="public-error"><div className="public-brand">fengler.</div><h1>Site indisponível</h1><p>{error||"Este endereço não está disponível."}</p></main>;
 const cfg=site.site||{};const accent=cfg.primary_color||site.tenant.primary_color||"#635bff";const realEstate=site.tenant.segment==="real_estate";
 return <main className="public-site" style={{"--site-accent":accent} as React.CSSProperties}>
  <header className="public-header"><a href="#" className="public-brand">{cfg.brand_name||site.tenant.name}</a><nav><a href="#sobre">Sobre</a><a href="#portfolio">{realEstate?"Imóveis":"Catálogo"}</a><a href="#contato">Contato</a></nav><a className="public-header-cta" href="#contato">{cfg.cta||"Fale conosco"}</a></header>
  <section className="public-hero" style={cfg.hero_image ? { backgroundImage: "linear-gradient(90deg,rgba(245,245,248,.96),rgba(245,245,248,.74)), url(" + cfg.hero_image + ")", backgroundSize: "cover", backgroundPosition: "center" } : undefined}><div className="public-hero-inner"><span className="public-kicker">{site.tenant.name}</span><h1>{cfg.headline||"Conheça nossa empresa"}</h1><p>{cfg.subheadline||"Conheça nossos produtos, serviços e entre em contato com nossa equipe."}</p><a className="public-main-cta" href="#contato">{cfg.cta||"Fale com nossa equipe"} <span>↗</span></a></div><div className="public-hero-decoration"><div className="public-orbit orbit-one"/><div className="public-orbit orbit-two"/><div className="public-orbit-core">{realEstate?"⌂":site.tenant.segment==="restaurant"?"✳":site.tenant.segment==="automotive"?"↗":"✦"}</div></div></section>
  <section className="public-about" id="sobre"><div><span className="public-kicker">QUEM SOMOS</span><h2>Feito para atender você.</h2></div><p>{cfg.about||"Apresente aqui sua empresa e o que torna seu negócio especial."}</p></section>
  <section className="public-catalog" id="portfolio"><div className="public-section-head"><div><span className="public-kicker">{realEstate?"OPORTUNIDADES":"NOSSO PORTFÓLIO"}</span><h2>{realEstate?"Destaques disponíveis":"Conheça nossos destaques"}</h2></div><span>{realEstate?site.properties.length:site.catalog.length} {realEstate?"imóveis":"itens"}</span></div>
   {realEstate?<div className="public-card-grid">{site.properties.map(item=><article className="public-item-card" key={item.id}>{item.cover_image?<img src={item.cover_image} alt={item.title}/>:<div className="public-item-placeholder">⌂</div>}<div className="public-item-content"><span>{item.transaction_type} · {item.property_type}</span><h3>{item.title}</h3><p>{[item.neighborhood,item.city].filter(Boolean).join(", ")}</p><b>{money(item.price)}</b><small>{item.bedrooms} quartos · {item.bathrooms} banheiros · {item.area_m2||"—"} m²</small></div></article>)}</div>:<div className="public-card-grid">{site.catalog.map(item=><article className="public-item-card" key={item.id}>{item.images?.[0]?<img src={item.images[0]} alt={item.name}/>:<div className="public-item-placeholder">✦</div>}<div className="public-item-content"><span>{item.item_type==="service"?"SERVIÇO":"PRODUTO"}</span><h3>{item.name}</h3><p>{item.description||""}</p>{item.price!==null&&<b>{money(item.price)}</b>}</div></article>)}</div>}
   {((realEstate&&!site.properties.length)||(!realEstate&&!site.catalog.length))&&<div className="public-empty">Estamos preparando novidades. Entre em contato para saber mais.</div>}
  </section>
  <section className="public-contact" id="contato"><div className="public-contact-copy"><span className="public-kicker">VAMOS CONVERSAR?</span><h2>Conte o que você procura.</h2><p>Preencha o formulário e nossa equipe entrará em contato.</p><div className="public-contact-details">{cfg.phone&&<span>{cfg.phone}</span>}{cfg.email&&<span>{cfg.email}</span>}{cfg.address&&<span>{cfg.address}</span>}</div></div><form className="public-contact-form" onSubmit={submit}>{sent?<div className="public-success"><strong>Mensagem enviada.</strong><p>Seus dados foram encaminhados à equipe.</p><button type="button" onClick={()=>setSent(false)}>Enviar outra mensagem</button></div>:<><label>Seu nome<input name="name" required maxLength={120} placeholder="Como podemos chamar você?"/></label><label>E-mail<input name="email" type="email" maxLength={254} placeholder="voce@email.com"/></label><label>Telefone<input name="phone" maxLength={40} placeholder="(00) 00000-0000"/></label><label>Como podemos ajudar?<textarea name="message" rows={3} maxLength={2000} placeholder="Conte um pouco sobre o que você precisa..."/></label><button disabled={sending}>{sending?"Enviando...":"Enviar mensagem ↗"}</button><small>Informe pelo menos um meio de contato: telefone ou e-mail.</small></>}{error&&<p className="public-form-error">{error}</p>}</form></section>
  <footer className="public-footer"><b>{cfg.brand_name||site.tenant.name}</b><span>Site desenvolvido com Fengler CRM</span></footer>
 </main>;
}
