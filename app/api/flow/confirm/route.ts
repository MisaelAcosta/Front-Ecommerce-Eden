import { flowRequest,Order,validPayment } from "@/lib/checkout";
import { failure,guard,HttpError } from "@/lib/security";
import { strapiAdminFetch } from "@/lib/strapi-admin";
export async function POST(req:Request) {
 try {
 await guard(req,"flow-callback",120,false);
 const reader=req.body?.getReader(); if(!reader) throw new HttpError(400,"Solicitud invalida.");
 let size=0;const parts:Uint8Array[]=[];
 for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>4096){await reader.cancel();throw new HttpError(413,"Solicitud demasiado grande.");}parts.push(value);}
 const token=new URLSearchParams(Buffer.concat(parts).toString()).get("token");
 if(!token||!/^[a-zA-Z0-9_-]{1,256}$/.test(token))throw new HttpError(400,"Solicitud invalida.");
 const payment=await flowRequest("payment/getStatus",{token});
 if(Number(payment.status)!==2)return new Response("ok");
 const found=await strapiAdminFetch<{data:Order[]}>(`/api/orders?filters[commerceOrder][$eq]=${encodeURIComponent(String(payment.commerceOrder))}&fields[0]=commerceOrder&fields[1]=total&fields[2]=flowToken&fields[3]=statusOrder`);
 const order=found.data?.[0];
 if(!order||!validPayment(order,payment,token))throw new HttpError(409,"El pago no coincide con el pedido.");
 await strapiAdminFetch(`/api/orders/${order.documentId}/confirm-payment`,{method:"POST",body:JSON.stringify({token})});
 return new Response("ok");
 }catch(error){return failure(error);}
}
