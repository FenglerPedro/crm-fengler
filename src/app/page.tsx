"use client";
import { useState } from "react";
import { Activity, ArrowDownRight, ArrowUpRight, Bell, Bot, BriefcaseBusiness, CalendarDays, Check, ChevronDown, CircleHelp, ClipboardList, Contact, Ellipsis, Filter, Home, LayoutDashboard, MessageCircle, MoreHorizontal, Plus, Search, Settings2, ShoppingBag, Sparkles, Users, Wallet, Zap } from "lucide-react";

const stages = [
  { name: "Novos leads", count: 8, deals: [{title:"Mariana Costa",detail:"Site · há 12 min",value:"R$ 2.400"},{title:"Lucas Ferreira",detail:"WhatsApp · há 1h",value:"R$ 890"}] },
  { name: "Em contato", count: 5, deals: [{title:"Rafael Mendes",detail:"WhatsApp · há 2h",value:"R$ 4.800"},{title:"Ana Clara",detail:"Instagram · ontem",value:"R$ 1.200"}] },
  { name: "Negociação", count: 3, deals: [{title:"Bruno Almeida",detail:"Retorno agendado",value:"R$ 7.500"}] },
  { name: "Convertidos", count: 12, deals: [{title:"Camila Rocha",detail:"Fechado hoje",value:"R$ 3.200"}] },
];
const contacts = [{name:"Mariana Costa",email:"mariana@email.com",status:"Novo",initials:"MC"},{name:"Rafael Mendes",email:"(54) 99912-3456",status:"Em contato",initials:"RM"},{name:"Camila Rocha",email:"camila@email.com",status:"Convertido",initials:"CR"},{name:"Lucas Ferreira",email:"(54) 99123-4567",status:"Novo",initials:"LF"}];
export default function HomePage(){
 const [active,setActive]=useState("Visão geral"); const [query,setQuery]=useState("");
 const nav=[{label:"Visão geral",icon:LayoutDashboard},{label:"Contatos",icon:Users},{label:"Oportunidades",icon:BriefcaseBusiness},{label:"Conversas",icon:MessageCircle},{label:"Catálogo",icon:ShoppingBag},{label:"Automações",icon:Zap}];
 const filtered=contacts.filter(c=>(c.name+" "+c.email).toLowerCase().includes(query.toLowerCase()));
 return <div className="app-shell">
  <aside className="sidebar"><div className="brand"><div className="brand-mark">f.</div> fengler<span style={{color:"#635bff"}}>.</span></div>
   <div className="workspace"><div className="workspace-logo">F</div><div style={{flex:1,fontSize:12,fontWeight:700}}>Workspace demo<small>Plano profissional</small></div><ChevronDown size={14} color="#8d91a0"/></div>
   <div className="nav-label">WORKSPACE</div>{nav.map(n=><button key={n.label} className={"nav-link "+(active===n.label?"active":"")} onClick={()=>setActive(n.label)}><n.icon size={17}/>{n.label}</button>)}
   <div className="nav-label">PREFERÊNCIAS</div><button className="nav-link" onClick={()=>setActive("Configurações")}><Settings2 size={17}/>Configurações</button><button className="nav-link" onClick={()=>setActive("Ajuda")}><CircleHelp size={17}/>Central de ajuda</button>
   <div className="sidebar-bottom"><div className="profile"><div className="avatar">PF</div><div style={{flex:1}}><strong style={{display:"block",fontSize:12}}>Pedro Fengler</strong><span style={{color:"#9296a2",fontSize:10}}>Administrador</span></div><MoreHorizontal size={17} color="#9296a2"/></div></div>
  </aside>
  <main className="main">
   <div className="topline"><div className="crumb">Workspace <span style={{padding:"0 7px",color:"#c3c5cc"}}>/</span> {active}</div><div className="top-actions"><div style={{position:"relative"}}><Search size={15} color="#969aa5" style={{position:"absolute",left:11,top:10}}/><input className="search" placeholder="Buscar contatos..." value={query} onChange={e=>setQuery(e.target.value)} style={{paddingLeft:33}}/></div><button className="icon-btn" aria-label="Notificações"><Bell size={16}/></button><div className="avatar" style={{width:34,height:34}}>PF</div></div></div>
   <div className="page-heading"><div><div className="eyebrow">SEGUNDA-FEIRA, 06 DE DEZEMBRO</div><h1>Visão geral</h1><p>Acompanhe o que está acontecendo no seu negócio.</p></div><button className="primary-btn" onClick={()=>setActive("Contatos")}><Plus size={15}/> Novo contato</button></div>
   <section className="stats">
    {[{label:"Contatos ativos",value:"248",change:"+12,8%",icon:Users,foot:"vs. mês anterior"},{label:"Oportunidades",value:"36",change:"+8,2%",icon:BriefcaseBusiness,foot:"em andamento"},{label:"Vendas no mês",value:"R$ 24,8k",change:"+18,4%",icon:Wallet,foot:"vs. mês anterior"},{label:"Conversas com IA",value:"184",change:"+24,1%",icon:Bot,foot:"atendimentos realizados"}].map(s=><div className="stat-card" key={s.label}><div className="stat-top"><span>{s.label}</span><div className="stat-icon"><s.icon size={16}/></div></div><div className="stat-value">{s.value}</div><div className="stat-foot"><span className="positive"><ArrowUpRight size={12} style={{display:"inline",verticalAlign:"-2px"}}/> {s.change}</span> {s.foot}</div></div>)}
   </section>
   <div className="content-grid">
    <section className="panel"><div className="panel-head"><div><div className="panel-title">Pipeline comercial</div><div className="panel-sub">Visualize suas oportunidades por etapa</div></div><button className="text-btn" onClick={()=>setActive("Oportunidades")}>Ver pipeline ↗</button></div>
     <div className="pipeline">{stages.map((s,i)=><div className="stage" key={s.name}><div className="stage-head"><span>{s.name}</span><span className="stage-count">{s.count}</span></div>{s.deals.map(d=><div className="deal" key={d.title}><strong>{d.title}</strong><small>{d.detail}</small><div className="deal-value">{d.value}</div></div>)}</div>)}</div>
    </section>
    <section className="panel"><div className="panel-head"><div><div className="panel-title">Atividade recente</div><div className="panel-sub">Últimas movimentações</div></div><button className="icon-btn" style={{width:30,height:30}}><Ellipsis size={16}/></button></div>
     {[{t:"Novo lead recebido",d:"Mariana Costa · Formulário do site",time:"há 12 min"},{t:"IA iniciou uma conversa",d:"Lucas Ferreira · WhatsApp",time:"há 34 min"},{t:"Oportunidade atualizada",d:"Camila Rocha · Convertido",time:"há 1h"},{t:"Lembrete agendado",d:"Rafael Mendes · Retorno",time:"há 2h"}].map((a,i)=><div className="activity" key={i}><div className="activity-dot"/><div><p><b>{a.t}</b><br/><span style={{color:"#858b98"}}>{a.d}</span></p><small>{a.time}</small></div></div>)}
    </section>
    <section className="panel"><div className="panel-head"><div><div className="panel-title">Contatos recentes</div><div className="panel-sub">Seus últimos leads cadastrados</div></div><button className="text-btn" onClick={()=>setActive("Contatos")}>Ver todos</button></div>
     <div className="contact-list">{filtered.map(c=><div className="contact-row" key={c.name}><div className="avatar">{c.initials}</div><div className="contact-meta"><strong>{c.name}</strong><small>{c.email}</small></div><span className={"status "+(c.status==="Em contato"?"pending":"")}>{c.status}</span></div>)}</div>
    </section>
    <section className="panel"><div className="panel-head"><div><div className="panel-title">Assistente inteligente</div><div className="panel-sub">Sua operação trabalhando em segundo plano</div></div><div className="stat-icon" style={{background:"#eaf8f2",color:"#18a874"}}><Sparkles size={16}/></div></div>
     <div style={{background:"#f8f7ff",border:"1px solid #efedff",borderRadius:11,padding:14}}><div style={{display:"flex",alignItems:"center",gap:8,fontSize:12,fontWeight:700}}><span style={{width:7,height:7,borderRadius:8,background:"#18a874"}}/> IA ativa</div><p style={{fontSize:11,color:"#777d8a",lineHeight:1.6,margin:"9px 0 12px"}}>A IA está pronta para responder novos contatos e registrar informações automaticamente no CRM.</p><button className="text-btn" onClick={()=>setActive("Automações")}>Configurar assistente →</button></div>
    </section>
   </div>
  </main>
  <nav className="mobile-nav">{[{label:"Início",icon:Home,tab:"Visão geral"},{label:"Contatos",icon:Contact,tab:"Contatos"},{label:"Pipeline",icon:ClipboardList,tab:"Oportunidades"},{label:"Conversas",icon:MessageCircle,tab:"Conversas"},{label:"Menu",icon:Ellipsis,tab:"Configurações"}].map(n=><button key={n.label} className={active===n.tab?"active":""} onClick={()=>setActive(n.tab)}><n.icon/><span>{n.label}</span></button>)}</nav>
 </div>;
}
