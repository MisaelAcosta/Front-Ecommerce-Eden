import "server-only";
import { strapiAdminFetch } from "./strapi-admin";
import { checkoutAccess, HttpError, identifier } from "./security";
import { flowSign } from "./flow/sign";
export type Order = { documentId: string; commerceOrder: string; statusOrder: string; total: number; flowToken?: string; paymentUrl?: string; paidAt?: string };
export async function authorizedOrder(id?: string, commerce?: string) {
 const access = await checkoutAccess(); const documentId = identifier(access.documentId);
 if ((id && id !== documentId) || (commerce && commerce !== access.commerceOrder)) throw new HttpError(403,"Pedido no autorizado.");
 const result = await strapiAdminFetch<{data:Order}>(`/api/orders/${documentId}?fields[0]=commerceOrder&fields[1]=statusOrder&fields[2]=total&fields[3]=flowToken&fields[4]=paymentUrl&fields[5]=paidAt`);
 if (!result.data || result.data.commerceOrder !== access.commerceOrder) throw new HttpError(404,"Pedido no encontrado.");
 return {order:result.data,access};
}
export async function flowRequest(endpoint: "payment/create" | "payment/getStatus", values:Record<string,string|number>) {
 const base=process.env.FLOW_API_BASE?.replace(/\/$/,"");
 if(!base || !["https://www.flow.cl/api","https://sandbox.flow.cl/api","https://api.flow.cl"].includes(base)) throw new HttpError(503,"Servicio de pago no configurado.");
 const apiKey=process.env.FLOW_API_KEY,key=process.env.FLOW_SECRET_KEY;
 if(!apiKey||!key) throw new HttpError(503,"Servicio de pago no configurado.");
 const params={...values,apiKey}; const form=new URLSearchParams();
 Object.entries(params).forEach(([k,v])=>form.set(k,String(v))); form.set("s",flowSign(params,key));
 const get=endpoint==="payment/getStatus";
 const result=await fetch(`${base}/${endpoint}${get?"?"+form:""}`,{method:get?"GET":"POST",...(get?{}:{headers:{"Content-Type":"application/x-www-form-urlencoded"},body:form.toString()}),cache:"no-store",signal:AbortSignal.timeout(15000),redirect:"error"});
 if(!result.ok) throw new HttpError(502,"No se pudo consultar el pago.");
 return await result.json();
}
export function validPayment(order:Order,payment:{commerceOrder?:unknown;amount?:unknown;currency?:unknown;status?:unknown},token:string) {
 return order.flowToken===token && payment.commerceOrder===order.commerceOrder && Number(payment.amount)===Number(order.total) && Number(order.total)>0 && payment.currency==="CLP" && Number(payment.status)===2;
}
