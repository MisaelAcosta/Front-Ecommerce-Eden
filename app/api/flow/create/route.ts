import { authorizedOrder,flowRequest } from "@/lib/checkout";
import { email,failure,guard,HttpError,jsonBody } from "@/lib/security";
import { strapiAdminFetch } from "@/lib/strapi-admin";
export async function POST(req:Request) {
 try {
 await guard(req,"flow-create",10); const body=await jsonBody<{commerceOrder?:string}>(req);
 const {order,access}=await authorizedOrder(undefined,body.commerceOrder);
 if(order.statusOrder!=="PENDING_PAYMENT") throw new HttpError(409,"El pedido no admite nuevos pagos.");
 if(order.flowToken&&order.paymentUrl) return Response.json({ok:true,token:order.flowToken,paymentUrl:order.paymentUrl});
 const site=process.env.SITE_URL;
 if(!site||new URL(site).protocol!=="https:") throw new HttpError(503,"Servicio no configurado.");
 const payment=await flowRequest("payment/create",{commerceOrder:order.commerceOrder,subject:`Compra Eden (${order.commerceOrder})`,currency:"CLP",amount:Number(order.total),email:email(access.email),urlReturn:`${site}/api/flow/return`,urlConfirmation:`${site}/api/flow/confirm`});
 const url=new URL(payment.url);
 if(url.protocol!=="https:"||!["www.flow.cl","sandbox.flow.cl","flow.cl"].includes(url.hostname)||typeof payment.token!=="string"||!/^[a-zA-Z0-9_-]{1,256}$/.test(payment.token)) throw new HttpError(502,"Respuesta de pago invalida.");
 url.searchParams.set("token",payment.token);
 await strapiAdminFetch(`/api/orders/${order.documentId}`,{method:"PUT",body:JSON.stringify({data:{flowToken:payment.token,paymentUrl:url.toString()}})});
 return Response.json({ok:true,token:payment.token,paymentUrl:url.toString()},{headers:{"Cache-Control":"no-store"}});
 }catch(error){return failure(error);}
}
