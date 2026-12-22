import{L as D,a2 as v,u as F,g as O}from"./framework.BUi6AYSi.js";/**
 * @license @lucide/vue v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const d={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":2,"stroke-linecap":"round","stroke-linejoin":"round"};/**
 * @license @lucide/vue v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const C=(...e)=>{const t=new Set;for(const i of e)if(typeof i=="string")for(const o of i.split(/\s+/))o&&t.add(o);return[...t].join(" ")};/**
 * @license @lucide/vue v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */function N(e){return e!=null}function T(e,t={}){var k,w;const i=t.attributeNames??{},o=n=>i[n]??n,s=e.size??e.width??d.width,a=e.size??e.height??d.height,c=((k=e.aliases)==null?void 0:k.filter(n=>typeof n=="string"&&n.trim()!=="").map(n=>`lucide-${n}`))??[],h=[...e.name?[`lucide-${e.name}`]:[],...c],f=((w=t.className)==null?void 0:w.split(" ").filter(Boolean))??[],g=t.includeDefaultClasses===!1?C(...f):C("lucide",...h,...f);let l=t.strokeWidth??d["stroke-width"];if(t.absoluteStrokeWidth){const n=Number(l)*Number(e.size??e.width??d.width)/Number(t.size??t.width??d.width);Number.isFinite(n)&&(l=n)}return["svg",{...Object.entries(d).reduce((n,[r,u])=>(n[o(r)]=u,n),{}),..."color"in t&&t.color&&{[o("stroke")]:t.color},..."size"in t&&N(t.size)&&{[o("width")]:t.size,[o("height")]:t.size},..."width"in t&&N(t.width)&&{[o("width")]:t.width},..."height"in t&&N(t.height)&&{[o("height")]:t.height},[o("stroke-width")]:l,...g&&{[o("class")]:g},[o("viewBox")]:`0 0 ${s} ${a}`,...t.hasA11yProp===!1?{[o("aria-hidden")]:"true"}:{},..."attributes"in t&&t.attributes},e.node.map(n=>{const[r,u,b]=n,S=t.nonScalingStroke?{[o("vector-effect")]:"non-scaling-stroke",...u}:u;return b?[r,S,b]:[r,S]})]}/**
 * @license @lucide/vue v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const X=e=>{if(e==null||typeof e!="object")return!1;for(const t in e)if(Object.prototype.hasOwnProperty.call(e,t)&&(t.startsWith("aria-")||t==="role"||t==="title")&&e[t]!=null)return!0;return!1};/**
 * @license @lucide/vue v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Z=e=>e==="";/**
 * @license @lucide/vue v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const H=e=>(e.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g)??[]).join("-").toLowerCase();/**
 * @license @lucide/vue v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const K=Symbol("lucide-icons");function U(){return D(K,{})}/**
 * @license @lucide/vue v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const y=(...e)=>{const t=e.find(i=>i!=null);return Z(t)||t===!0},_=({name:e,iconNode:t,"icon-node":i,icon:o={name:e&&H(e),node:t??i??[],size:24,aliases:[]},absoluteStrokeWidth:s,"absolute-stroke-width":a,nonScalingStroke:c,"non-scaling-stroke":h,strokeWidth:f,"stroke-width":g,size:l,width:x=l,height:k=l,color:w,...n},{slots:r})=>{var W;const{size:u,color:b,strokeWidth:S=2,absoluteStrokeWidth:z=!1,nonScalingStroke:A=!1,class:j=""}=U(),B=y(s,a,z),L=y(c,h,A);delete n.class;const P=(W=r.default)==null?void 0:W.call(r),[,m,I=[]]=T(o,{color:w??b,width:x??l??u,height:k??l??u,strokeWidth:f??g??S,absoluteStrokeWidth:B,nonScalingStroke:L,className:j,hasA11yProp:X(n),attributes:n});return v("svg",m,[...I.map(([$,E])=>v($,E)),...P??[]])};/**
 * @license @lucide/vue v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */function G(e,t=[]){const i=typeof e=="string"?{name:e,node:t}:e;return(o,{slots:s})=>v(_,{...o,icon:i},s.default?{default:s.default}:void 0)}function J(){const{lang:e,theme:t}=F(),i=t.value.socialLinks.find(c=>c.icon==="github").link.replace(/\/$/,""),o=()=>e.value.startsWith("zh"),s=(c,h)=>o()?c:h;return{zh:o,t:s,link:c=>O(s("/","/en/")+c),repo:i}}export{G as c,J as u};
