"use client";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity, ArrowDownRight, ArrowUpRight, Bell, Bot, Building2, CalendarDays,
  Check, ChevronDown, CircleHelp, ClipboardList, Contact, Ellipsis, Filter,
  Home, LayoutDashboard, LogOut, Mail, MapPin, Menu, MessageCircle, Moon,
  MoreHorizontal, Plus, Search, Settings2, ShoppingBag, Sparkles, Sun, Users,
  Wallet, X, BedDouble, Bath, Ruler, Pencil, Trash2, Phone, SlidersHorizontal
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Tenant = { id:string; name:string; segment:string };
type Property = { id:string; tenant_id:string; title:string; property_type:string; transaction_type:string; price:number; bedrooms:number; bathrooms:number; area_m2:number|null; city:string|null; neighborhood:string|null; status:string; description:string|null };
type ContactRow = { id:string; name:string; email:string|null; phone:string|null; source:string; status:string; notes:string|null };
type Deal = { id:string; title:string; stage:string; value:number; contact_id:string|null; contacts?:{name:string}|null };
type Conversation = { id:string; channel:string; status:string; created_at:string; contacts?:{name:string}|null };
type Tab = "Visão geral"|"Contatos"|"Oportunidades"|"Imóveis"|"Conversas"|"Catálogo"|"Automações"|"Configurações";

const nav:{label:Tab;icon:any}[]=[
 {label:"Visão geral",icon:LayoutDashboard},{label:"Contatos",icon:Users},
 {label:"Oportunidades",icon:ClipboardList},{label:"Imóveis",icon:Building2},
 {label:"Conversas",icon:MessageCircle},{label:"Catálogo",icon:ShoppingBag},
 {label:"Automações",icon:Sparkles},{label:"Configurações",icon:Settings2}
];
const brl=(v:number)=>new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL",maximumFractionDigits:0}).format(Number(v)||0);
const statusLabel=(s:string)=>({available:"Disponível",reserved:"Reservado",sold:"Vendido",rented:"Alugado",inactive:"Inativo",new:"Novo",contacted:"Em atendimento",qualified:"Qualificado",won:"Fechado",lost:"Perdido"} as Record<string,string>)[s]||s;
const initials=(name:string)=>name.split(" ").slice(0,2).map(x=>x[0]).join("").toUpperCase();

export default function HomePage(){
 const router=useRouter();
 const [active,setActive]=useState<Tab>("Visão geral");
 const [tenant,setTenant]=useState<Tenant|null>(null);
 const [role,setRole]=useState("owner");
 const [properties,setProperties]=useState<Property[]>([]);
 const [contacts,setContacts]=useState<ContactRow[]>([]);
 const [deals,setDeals]=useState<Deal[]>([]);
 const [conversations,setConversations]=useState<Conversation[]>([]);
 const [loading,setLoading]=useState(true);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 const [toast,setToast]=useState("");
 const [dark,setDark]=useState(false);
 const [query,setQuery]=useState("");
 const [modal,setModal]=useState<"property"|"contact"|"deal"|null>(null);
 const [editing,setEditing]=useState<Property|ContactRow|null>(null);
 const [companyName,setCompanyName]=useState("Imobiliária Horizonte");
 const [mobileMenu,setMobileMenu]=useState(false);

 useEffect(()=>{const saved=window.localStorage.getItem("fengler-theme");const isDark=saved==="dark";setDark(isDark);document.documentElement.dataset.theme=isDark?"dark":"light";const savedCompany=window.localStorage.getItem("fengler-company-name");if(savedCompany)setCompanyName(savedCompany);},[]);
 const toggleTheme=()=>{const next=!dark;setDark(next);document.documentElement.dataset.theme=next?"dark":"light";window.localStorage.setItem("fengler-theme",next?"dark":"light");};

 const loadData=useCallback(async()=>{
  setLoading(true);setError("");
  try{
   const supabase=createClient();
   const {data:{user},error:userError}=await supabase.auth.getUser();
   if(userError)throw userError;
   if(!user){router.replace("/login");return;}
   const {data:membership,error:membershipError}=await supabase.from("tenant_memberships").select("tenant_id,role,tenants(id,name,segment)").eq("user_id",user.id).maybeSingle();
   if(membershipError)throw membershipError;
   if(!membership){setTenant(null);setLoading(false);return;}
   const t=(membership as any).tenants as Tenant;
   setTenant(t);setRole(membership.role||"owner");
   const [p,c,d,cv]=await Promise.all([
    supabase.from("properties").select("*").eq("tenant_id",membership.tenant_id).order("created_at",{ascending:false}),
    supabase.from("contacts").select("*").eq("tenant_id",membership.tenant_id).order("created_at",{ascending:false}),
    supabase.from("deals").select("*,contacts(name)").eq("tenant_id",membership.tenant_id).order("created_at",{ascending:false}),
    supabase.from("conversations").select("*,contacts(name)").eq("tenant_id",membership.tenant_id).order("created_at",{ascending:false})
   ]);
   if(p.error)throw p.error;if(c.error)throw c.error;if(d.error)throw d.error;if(cv.error)throw cv.error;
   setProperties((p.data||[]) as Property[]);setContacts((c.data||[]) as ContactRow[]);setDeals((d.data||[]) as Deal[]);setConversations((cv.data||[]) as Conversation[]);
  }catch(e){setError(e instanceof Error?e.message:"Não foi possível carregar os dados.");}
  finally{setLoading(false);}
 },[router]);
 useEffect(()=>{loadData();},[loadData]);

 const notify=(message:string)=>{setToast(message);window.setTimeout(()=>setToast(""),3200);};
 const createWorkspace=async(e:FormEvent)=>{e.preventDefault();setBusy(true);setError("");try{const {error}=await createClient().rpc("create_real_estate_workspace",{company_name:companyName});if(error)throw error;await loadData();notify("Workspace imobiliário criado.");}catch(e){const message=e&&typeof e==="object"&&"message" in e?String((e as {message:unknown}).message):e instanceof Error?e.message:"Falha ao criar workspace.";setError(message);}finally{setBusy(false);}};
 const signOut=async()=>{await createClient().auth.signOut();router.replace("/login");router.refresh();};
 const openModal=(kind:"property"|"contact"|"deal",item?:Property|ContactRow)=>{setEditing(item||null);setModal(kind);};
 const saveRecord=async(e:FormEvent<HTMLFormElement>)=>{
  e.preventDefault();if(!tenant)return;setBusy(true);setError("");
  const fd=new FormData(e.currentTarget);const supabase=createClient();
  try{
   if(modal==="property"){
    const payload={tenant_id:tenant.id,title:String(fd.get("title")),property_type:String(fd.get("property_type")),transaction_type:String(fd.get("transaction_type")),price:Number(fd.get("price")||0),bedrooms:Number(fd.get("bedrooms")||0),bathrooms:Number(fd.get("bathrooms")||0),area_m2:fd.get("area_m2")?Number(fd.get("area_m2")):null,city:String(fd.get("city")||""),neighborhood:String(fd.get("neighborhood")||""),status:String(fd.get("status")||"available"),description:String(fd.get("description")||"")};
    const result=editing?await supabase.from("properties").update(payload).eq("id",editing.id):await supabase.from("properties").insert(payload);
    if(result.error)throw result.error;
   }else if(modal==="contact"){
    const payload={tenant_id:tenant.id,name:String(fd.get("name")),email:String(fd.get("email")||""),phone:String(fd.get("phone")||""),source:String(fd.get("source")||"manual"),status:String(fd.get("status")||"new"),notes:String(fd.get("notes")||"")};
    const result=editing?await supabase.from("contacts").update(payload).eq("id",editing.id):await supabase.from("contacts").insert(payload);
    if(result.error)throw result.error;
   }else if(modal==="deal"){
    const payload={tenant_id:tenant.id,title:String(fd.get("title")),contact_id:String(fd.get("contact_id")||"")||null,stage:String(fd.get("stage")||"Novo lead"),value:Number(fd.get("value")||0)};
    const {error}=await supabase.from("deals").insert(payload);if(error)throw error;
   }
   setModal(null);setEditing(null);await loadData();notify("Registro salvo com sucesso.");
  }catch(e){setError(e instanceof Error?e.message:"Erro ao salvar registro.");}
  finally{setBusy(false);}
 };
 const deleteProperty=async(id:string)=>{if(!confirm("Excluir este imóvel?"))return;const {error}=await createClient().from("properties").delete().eq("id",id);if(error){setError(error.message);return;}await loadData();notify("Imóvel excluído.");};
 const changeDealStage=async(id:string,stage:string)=>{const {error}=await createClient().from("deals").update({stage}).eq("id",id);if(error){setError(error.message);return;}await loadData();notify("Etapa atualizada.");};
 const filteredProperties=useMemo(()=>properties.filter(p=>(p.title+" "+(p.city||"")+" "+(p.neighborhood||"")).toLowerCase().includes(query.toLowerCase())),[properties,query]);
 const filteredContacts=useMemo(()=>contacts.filter(c=>(c.name+" "+(c.email||"")+" "+(c.phone||"")).toLowerCase().includes(query.toLowerCase())),[contacts,query]);
 const filteredDeals=useMemo(()=>deals.filter(d=>(d.title+" "+(d.contacts?.name||"")).toLowerCase().includes(query.toLowerCase())),[deals,query]);
 const activeProperties=properties.filter(p=>p.status==="available").length;
 const openDeals=deals.filter(d=>!["Fechado","won","lost","Perdido"].includes(d.stage));
 const totalPipeline=openDeals.reduce((sum,d)=>sum+Number(d.value||0),0);
 const heading:Record<Tab,string>={"Visão geral":"Acompanhe o desempenho da imobiliária.","Contatos":"Gerencie compradores, vendedores e interessados.","Oportunidades":"Acompanhe negociações e próximas etapas.","Imóveis":"Gerencie os imóveis disponíveis na carteira.","Conversas":"Centralize o histórico de atendimento.","Catálogo":"Visualize o portfólio publicado.","Automações":"Configure os fluxos de atendimento e captação.","Configurações":"Preferências do workspace e da sua conta."};

 if(loading)return <div className="loading-screen"><div className="brand"><div className="brand-mark">f.</div> fengler<span style={{color:"#635bff"}}>.</span></div><div className="loading-line"/>Carregando seu workspace...</div>;
 if(!tenant)return <main className="onboarding-wrap"><section className="onboarding-card"><div className="brand"><div className="brand-mark">f.</div> fengler<span style={{color:"#635bff"}}>.</span></div><div className="eyebrow">PRIMEIRO ACESSO</div><h1>Configure sua imobiliária</h1><p>Vamos criar o ambiente da primeira empresa. Ele terá dados próprios e isolados dos demais clientes.</p><form onSubmit={createWorkspace}><label>Nome da imobiliária<input value={companyName} onChange={e=>setCompanyName(e.target.value)} required minLength={3}/></label>{error&&<div className="error-text">{error}</div>}<button className="primary-btn full" disabled={busy}>{busy?"Criando workspace...":"Criar imobiliária"}</button></form><button className="subtle-btn" onClick={signOut}>Sair da conta</button></section></main>;

 return <div className="app-shell">
  <aside className={"sidebar "+(mobileMenu?"sidebar-open":"")}>
   <div className="brand"><div className="brand-mark">f.</div> fengler<span style={{color:"#635bff"}}>.</span><button className="mobile-close" onClick={()=>setMobileMenu(false)}><X size={18}/></button></div>
   <div className="workspace"><div className="workspace-logo">H</div><div style={{flex:1,fontSize:12,fontWeight:700}}>{tenant.name}<small>Plano profissional · Imobiliária</small></div><ChevronDown size={14} color="var(--muted)"/></div>
   <div className="nav-label">GESTÃO</div>
   {nav.map(n=><button key={n.label} className={"nav-link "+(active===n.label?"active":"")} onClick={()=>{setActive(n.label);setQuery("");setMobileMenu(false);}}><n.icon size={17}/>{n.label}</button>)}
   <div className="sidebar-bottom"><button className="nav-link" onClick={toggleTheme}>{dark?<Sun size={17}/>:<Moon size={17}/>}Tema {dark?"claro":"escuro"}</button><div className="profile"><div className="avatar">PF</div><div style={{flex:1}}><strong style={{display:"block",fontSize:12}}>Administrador</strong><span style={{color:"var(--muted)",fontSize:10}}>{role==="owner"?"Proprietário":role}</span></div><button className="icon-plain" onClick={signOut} title="Sair"><LogOut size={16}/></button></div></div>
  </aside>
  <main className="main">
   <div className="topline"><div className="crumb"><button className="hamburger" onClick={()=>setMobileMenu(true)}><Menu size={18}/></button>{tenant.name}<span style={{padding:"0 7px",color:"var(--muted)"}}>/</span>{active}</div><div className="top-actions"><div className="search-wrap"><Search size={15}/><input className="search" placeholder="Buscar nesta tela..." value={query} onChange={e=>setQuery(e.target.value)}/></div><button className="icon-btn" onClick={toggleTheme} aria-label="Alternar tema">{dark?<Sun size={16}/>:<Moon size={16}/>}</button><button className="icon-btn" aria-label="Notificações"><Bell size={16}/></button><div className="avatar" style={{width:34,height:34}}>PF</div></div></div>
   <div className="page-heading"><div><div className="eyebrow">IMOBILIÁRIA · WORKSPACE</div><h1>{active}</h1><p>{heading[active]}</p></div>{(active==="Imóveis"||active==="Catálogo")&&<button className="primary-btn" onClick={()=>openModal("property")}><Plus size={15}/> Novo imóvel</button>}{active==="Contatos"&&<button className="primary-btn" onClick={()=>openModal("contact")}><Plus size={15}/> Novo contato</button>}{active==="Oportunidades"&&<button className="primary-btn" onClick={()=>openModal("deal")}><Plus size={15}/> Nova oportunidade</button>}</div>
   {error&&<div className="error-banner">{error}<button onClick={()=>setError("")}><X size={15}/></button></div>}
   {active==="Visão geral"&&<><section className="stats">
    {[{label:"Contatos cadastrados",value:String(contacts.length),icon:Users,foot:"na base da imobiliária"},{label:"Imóveis disponíveis",value:String(activeProperties),icon:Building2,foot:"na carteira atual"},{label:"Oportunidades abertas",value:String(openDeals.length),icon:ClipboardList,foot:"em negociação"},{label:"Valor do pipeline",value:brl(totalPipeline),icon:Wallet,foot:"em oportunidades abertas"}].map(s=><div className="stat-card" key={s.label}><div className="stat-top"><span>{s.label}</span><div className="stat-icon"><s.icon size={16}/></div></div><div className="stat-value">{s.value}</div><div className="stat-foot">{s.foot}</div></div>)}
   </section><div className="content-grid"><section className="panel"><div className="panel-head"><div><div className="panel-title">Imóveis em destaque</div><div className="panel-sub">Visão rápida da carteira</div></div><button className="text-btn" onClick={()=>setActive("Imóveis")}>Ver todos ↗</button></div><div className="property-mini-list">{properties.slice(0,4).map(p=><div className="property-mini" key={p.id}><div className="property-placeholder"><Building2 size={20}/></div><div className="contact-meta"><strong>{p.title}</strong><small>{p.neighborhood||p.city||"Localização não informada"} · {p.bedrooms} quartos</small></div><b>{brl(p.price)}</b></div>)}{!properties.length&&<div className="empty-state">Nenhum imóvel cadastrado ainda.</div>}</div></section><section className="panel"><div className="panel-head"><div><div className="panel-title">Atividade comercial</div><div className="panel-sub">Últimos contatos recebidos</div></div><button className="text-btn" onClick={()=>setActive("Contatos")}>Ver contatos</button></div>{contacts.slice(0,5).map(c=><div className="contact-row" key={c.id}><div className="avatar">{initials(c.name)}</div><div className="contact-meta"><strong>{c.name}</strong><small>{c.source} · {c.phone||c.email||"Sem contato"}</small></div><span className="status">{statusLabel(c.status)}</span></div>)}{!contacts.length&&<div className="empty-state">Ainda não há contatos cadastrados.</div>}</section></div></>}
   {active==="Imóveis"&&<section className="panel"><div className="panel-head"><div><div className="panel-title">Carteira de imóveis</div><div className="panel-sub">{filteredProperties.length} imóvel(is) encontrado(s)</div></div><div className="filter-label"><SlidersHorizontal size={14}/> Todos os status</div></div><div className="table-wrap"><table><thead><tr><th>Imóvel</th><th>Tipo</th><th>Localização</th><th>Valor</th><th>Status</th><th></th></tr></thead><tbody>{filteredProperties.map(p=><tr key={p.id}><td><b>{p.title}</b><small>{p.transaction_type} · {p.bedrooms} quartos · {p.area_m2||"—"} m²</small></td><td>{p.property_type}</td><td>{[p.neighborhood,p.city].filter(Boolean).join(", ")||"—"}</td><td><b>{brl(p.price)}</b></td><td><span className={"status "+(p.status!=="available"?"pending":"")}>{statusLabel(p.status)}</span></td><td><div className="row-actions"><button className="icon-plain" onClick={()=>openModal("property",p)} title="Editar"><Pencil size={15}/></button><button className="icon-plain danger" onClick={()=>deleteProperty(p.id)} title="Excluir"><Trash2 size={15}/></button></div></td></tr>)}</tbody></table>{!filteredProperties.length&&<div className="empty-state">Nenhum imóvel encontrado. Use “Novo imóvel” para cadastrar o primeiro.</div>}</div></section>}
   {active==="Catálogo"&&<div className="property-grid">{filteredProperties.map(p=><article className="property-card" key={p.id}><div className="property-cover"><Building2 size={30}/><span className="status">{statusLabel(p.status)}</span></div><div className="property-card-body"><div className="property-type">{p.transaction_type} · {p.property_type}</div><h3>{p.title}</h3><div className="property-location"><MapPin size={13}/>{[p.neighborhood,p.city].filter(Boolean).join(", ")}</div><strong className="property-price">{brl(p.price)}</strong><div className="property-features"><span><BedDouble size={14}/>{p.bedrooms}</span><span><Bath size={14}/>{p.bathrooms}</span><span><Ruler size={14}/>{p.area_m2||"—"} m²</span></div><button className="secondary-btn" onClick={()=>openModal("property",p)}>Editar imóvel</button></div></article>)}{!filteredProperties.length&&<div className="empty-state">Cadastre imóveis para montar o catálogo.</div>}</div>}
   {active==="Contatos"&&<section className="panel"><div className="panel-head"><div><div className="panel-title">Base de contatos</div><div className="panel-sub">{filteredContacts.length} contato(s)</div></div><button className="filter-label"><Filter size={14}/> Filtrar</button></div><div className="table-wrap"><table><thead><tr><th>Nome</th><th>Telefone</th><th>E-mail</th><th>Origem</th><th>Status</th><th></th></tr></thead><tbody>{filteredContacts.map(c=><tr key={c.id}><td><div className="table-person"><div className="avatar">{initials(c.name)}</div><b>{c.name}</b></div></td><td>{c.phone||"—"}</td><td>{c.email||"—"}</td><td>{c.source}</td><td><span className="status">{statusLabel(c.status)}</span></td><td><button className="icon-plain" onClick={()=>openModal("contact",c)}><Pencil size={15}/></button></td></tr>)}</tbody></table>{!filteredContacts.length&&<div className="empty-state">Nenhum contato encontrado.</div>}</div></section>}
   {active==="Oportunidades"&&<section className="panel"><div className="panel-head"><div><div className="panel-title">Pipeline de vendas</div><div className="panel-sub">Atualize a etapa conforme a negociação avança.</div></div></div><div className="deal-list">{filteredDeals.map(d=><div className="deal-row" key={d.id}><div className="deal-main"><b>{d.title}</b><small>{d.contacts?.name||"Contato não vinculado"}</small></div><strong>{brl(d.value)}</strong><select value={d.stage} onChange={e=>changeDealStage(d.id,e.target.value)}><option>Novo lead</option><option>Em atendimento</option><option>Visita agendada</option><option>Proposta</option><option>Fechado</option><option>Perdido</option></select></div>)}{!filteredDeals.length&&<div className="empty-state">Nenhuma oportunidade cadastrada. Crie uma para acompanhar uma negociação.</div>}</div></section>}
   {active==="Conversas"&&<section className="panel"><div className="panel-head"><div><div className="panel-title">Caixa de entrada</div><div className="panel-sub">Conversas vinculadas aos contatos</div></div><span className="status pending">WhatsApp ainda não conectado</span></div>{conversations.map(c=><div className="contact-row" key={c.id}><div className="avatar"><MessageCircle size={16}/></div><div className="contact-meta"><strong>{c.contacts?.name||"Contato"}</strong><small>{c.channel} · {new Date(c.created_at).toLocaleString("pt-BR")}</small></div><span className="status">{c.status}</span></div>)}{!conversations.length&&<div className="empty-state"><MessageCircle size={25}/><b>Nenhuma conversa registrada</b><span>Quando o WhatsApp ou os formulários forem integrados, o histórico aparecerá aqui.</span></div>}</section>}
   {active==="Automações"&&<div className="content-grid"><section className="panel"><div className="panel-head"><div><div className="panel-title">Assistente de atendimento</div><div className="panel-sub">Preparação da camada de IA</div></div><div className="stat-icon"><Bot size={17}/></div></div><div className="automation-card"><div className="automation-icon"><Sparkles size={18}/></div><div><b>Qualificação de interessados</b><p>Coletar tipo de imóvel, faixa de preço, região e prazo de compra.</p><span className="status pending">Aguardando configuração da API</span></div></div><div className="automation-card"><div className="automation-icon"><MessageCircle size={18}/></div><div><b>Primeiro contato automático</b><p>Responder leads recebidos por formulário e encaminhar para atendimento.</p><span className="status pending">Aguardando conexão do canal</span></div></div></section><section className="panel"><div className="panel-title">Próximas integrações</div><p className="panel-sub" style={{lineHeight:1.7}}>A estrutura do CRM já está pronta para receber os eventos de formulário e conversas. A conexão com Groq e WhatsApp ainda não foi ativada.</p></section></div>}
   {active==="Configurações"&&<div className="settings-grid"><section className="panel"><div className="panel-title">Aparência</div><div className="panel-sub">Personalize a visualização do painel.</div><div className="setting-row"><div><b>Tema escuro</b><small>Reduz o brilho da interface.</small></div><button className={"theme-switch "+(dark?"on":"")} onClick={toggleTheme}><span/></button></div></section><section className="panel"><div className="panel-title">Workspace</div><div className="panel-sub">Dados da empresa conectada.</div><div className="setting-row"><div><b>{tenant.name}</b><small>Segmento: imobiliária</small></div><span className="status">Ativo</span></div><div className="setting-row"><div><b>Seu acesso</b><small>Perfil: {role==="owner"?"Proprietário":role}</small></div><button className="text-btn" onClick={signOut}>Sair da conta</button></div></section></div>}
  </main>
  <nav className="mobile-nav">{[{label:"Início",icon:Home,tab:"Visão geral" as Tab},{label:"Contatos",icon:Contact,tab:"Contatos" as Tab},{label:"Imóveis",icon:Building2,tab:"Imóveis" as Tab},{label:"Negócios",icon:ClipboardList,tab:"Oportunidades" as Tab},{label:"Menu",icon:Ellipsis,tab:"Configurações" as Tab}].map(n=><button key={n.label} className={active===n.tab?"active":""} onClick={()=>setActive(n.tab)}><n.icon/><span>{n.label}</span></button>)}</nav>
  {toast&&<div className="toast"><Check size={15}/>{toast}</div>}
  {modal&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget){setModal(null);setEditing(null);}}}><form className="modal-card" onSubmit={saveRecord}><div className="modal-head"><div><b>{editing?"Editar":"Novo"} {modal==="property"?"imóvel":modal==="contact"?"contato":"oportunidade"}</b><small>Os dados serão salvos no workspace {tenant.name}.</small></div><button type="button" className="icon-plain" onClick={()=>{setModal(null);setEditing(null);}}><X size={18}/></button></div>
   {modal==="property"&&<div className="form-grid"><label className="span-2">Título do imóvel<input name="title" required defaultValue={(editing as Property|null)?.title||""} placeholder="Ex.: Apartamento com suíte no centro"/></label><label>Tipo<select name="property_type" defaultValue={(editing as Property|null)?.property_type||"Apartamento"}><option>Apartamento</option><option>Casa</option><option>Terreno</option><option>Comercial</option><option>Rural</option></select></label><label>Finalidade<select name="transaction_type" defaultValue={(editing as Property|null)?.transaction_type||"Venda"}><option>Venda</option><option>Aluguel</option></select></label><label>Preço (R$)<input name="price" type="number" min="0" required defaultValue={(editing as Property|null)?.price||""}/></label><label>Área (m²)<input name="area_m2" type="number" min="0" step="0.01" defaultValue={(editing as Property|null)?.area_m2||""}/></label><label>Quartos<input name="bedrooms" type="number" min="0" defaultValue={(editing as Property|null)?.bedrooms||0}/></label><label>Banheiros<input name="bathrooms" type="number" min="0" defaultValue={(editing as Property|null)?.bathrooms||0}/></label><label>Cidade<input name="city" defaultValue={(editing as Property|null)?.city||"Carazinho"}/></label><label>Bairro<input name="neighborhood" defaultValue={(editing as Property|null)?.neighborhood||""}/></label><label>Status<select name="status" defaultValue={(editing as Property|null)?.status||"available"}><option value="available">Disponível</option><option value="reserved">Reservado</option><option value="sold">Vendido</option><option value="rented">Alugado</option><option value="inactive">Inativo</option></select></label><label className="span-2">Descrição<textarea name="description" rows={3} defaultValue={(editing as Property|null)?.description||""}/></label></div>}
   {modal==="contact"&&<div className="form-grid"><label className="span-2">Nome completo<input name="name" required defaultValue={(editing as ContactRow|null)?.name||""}/></label><label>E-mail<input name="email" type="email" defaultValue={(editing as ContactRow|null)?.email||""}/></label><label>Telefone<input name="phone" defaultValue={(editing as ContactRow|null)?.phone||""}/></label><label>Origem<select name="source" defaultValue={(editing as ContactRow|null)?.source||"manual"}><option value="manual">Manual</option><option value="site">Site</option><option value="whatsapp">WhatsApp</option><option value="instagram">Instagram</option><option value="indicacao">Indicação</option></select></label><label>Status<select name="status" defaultValue={(editing as ContactRow|null)?.status||"new"}><option value="new">Novo</option><option value="contacted">Em atendimento</option><option value="qualified">Qualificado</option><option value="won">Convertido</option></select></label><label className="span-2">Observações<textarea name="notes" rows={3} defaultValue={(editing as ContactRow|null)?.notes||""}/></label></div>}
   {modal==="deal"&&<div className="form-grid"><label className="span-2">Nome da oportunidade<input name="title" required placeholder="Ex.: Compra de apartamento de 3 quartos"/></label><label className="span-2">Contato<select name="contact_id"><option value="">Sem contato vinculado</option>{contacts.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label>Valor estimado (R$)<input name="value" type="number" min="0" defaultValue="0"/></label><label>Etapa<select name="stage"><option>Novo lead</option><option>Em atendimento</option><option>Visita agendada</option><option>Proposta</option><option>Fechado</option><option>Perdido</option></select></label></div>}
   {error&&<div className="error-text">{error}</div>}<div className="modal-actions"><button type="button" className="secondary-btn" onClick={()=>{setModal(null);setEditing(null);}}>Cancelar</button><button className="primary-btn" disabled={busy}>{busy?"Salvando...":"Salvar registro"}</button></div>
  </form></div>}
 </div>;
}
