import { authorizedOrder } from "@/lib/checkout";
import { failure,guard,HttpError } from "@/lib/security";
export async function GET(req:Request) {
 try {await guard(req,"flow-status",120,false); const {order}=await authorizedOrder();
 if(new URL(req.url).searchParams.get("token")!==order.flowToken) throw new HttpError(403,"Pedido no autorizado.");
 return Response.json({ok:true,data:{status:order.statusOrder==="PAID"?2:1}},{headers:{"Cache-Control":"no-store"}});
 }catch(error){return failure(error);}
}
