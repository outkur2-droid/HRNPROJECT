window.addEventListener('error',(e)=>{document.body.innerHTML='<pre style="color:#f87171;background:#090d16;padding:24px;font-size:15px">'+(e.error?.stack||e.message)+'</pre>';});
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';
class EB extends React.Component { constructor(p){ super(p); this.state={e:null}; } static getDerivedStateFromError(e){ return {e}; } render(){ return this.state.e ? React.createElement('pre',{style:{color:'#f87171',background:'#090d16',padding:'24px',fontSize:'15px',whiteSpace:'pre-wrap'}},String(this.state.e.stack||this.state.e)) : this.props.children; } }
createRoot(document.getElementById('root')).render(React.createElement(EB, null, React.createElement(App)));
