import { authorizedOrder } from "@/lib/checkout";
import { failure,guard } from "@/lib/security";
export async function GET(req:Request) {
 try { await guard(req,"order-status",120,false); const q=new URL(req.url).searchParams;
 const {order}=await authorizedOrder(q.get("orderDocumentId")||undefined,q.get("commerceOrder")||undefined);
 return Response.json({ok:true,data:{statusOrder:order.statusOrder,paidAt:order.paidAt,commerceOrder:order.commerceOrder}},{headers:{"Cache-Control":"no-store"}});
 } catch(error) {return failure(error);}
}
