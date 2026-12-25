const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const ts=require("typescript");
const backendRoot=process.env.EDEN_BACKEND_PATH || ".security-work/backend";
function load(file,mocks={}) {
 const source=fs.readFileSync(path.resolve(file),"utf8");
 const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText;
 const testModule={exports:{}};
 const customRequire=(id)=>{
  if(id in mocks)return mocks[id];
  if(id==="server-only")return {};
  if(id.startsWith("node:"))return require(id);
  if(id.startsWith("."))return load(path.resolve(path.dirname(file),id)+".ts",mocks);
  throw new Error("Unmocked import: "+id);
 };
 vm.runInThisContext("(function(require,module,exports){"+js+"\n})",{filename:file})(customRequire,testModule,testModule.exports);
 return testModule.exports;
}
process.env.SITE_URL="https://eden.test";
process.env.CHECKOUT_SIGNING_SECRET="s".repeat(64);
process.env.EDEN_INTERNAL_SECRET="i".repeat(64);
delete process.env.RATE_LIMIT_REDIS_REST_URL;
delete process.env.RATE_LIMIT_REDIS_REST_TOKEN;
process.env.NODE_ENV="test";
const jar=new Map();
const security=load("lib/security.ts",{"next/headers":{cookies:async()=>({get:k=>jar.has(k)?{value:jar.get(k)}:undefined,set:(k,v)=>jar.set(k,v)}),headers:async()=>new Headers({origin:"https://eden.test"})}});
test("receipt rejects tampering, wrong purpose, expiry and missing signature",()=>{
 const token=security.signReceipt("checkout",{documentId:"order1"});
 assert.equal(security.verifyReceipt("checkout",token).documentId,"order1");
 assert.throws(()=>security.verifyReceipt("quote",token));
 assert.throws(()=>security.verifyReceipt("checkout",token+".extra"));
 assert.throws(()=>security.verifyReceipt("checkout","broken"));
 assert.throws(()=>security.verifyReceipt("checkout",security.signReceipt("checkout",{},-1)));
 const [,sig]=token.split(".");
 const altered=Buffer.from(JSON.stringify({kind:"checkout",data:{documentId:"other"},exp:9999999999})).toString("base64url");
 assert.throws(()=>security.verifyReceipt("checkout",altered+"."+sig));
});
test("same-origin enforcement rejects absent and foreign origins",()=>{
 security.sameOrigin(new Headers({origin:"https://eden.test"}));
 assert.throws(()=>security.sameOrigin(new Headers()));
 assert.throws(()=>security.sameOrigin(new Headers({origin:"https://evil.test"})));
});
test("bounded JSON rejects oversized and invalid payloads",async()=>{
 await assert.rejects(()=>security.jsonBody(new Request("https://eden.test",{method:"POST",headers:{"content-type":"application/json"},body:'{"long":"123456789"}'}),8),e=>e.status===413);
 await assert.rejects(()=>security.jsonBody(new Request("https://eden.test",{method:"POST",headers:{"content-type":"application/json"},body:"{"})),e=>e.status===400);
});
test("repeated valid same-origin requests do not encounter a rate limiter",async()=>{
 for(let i=0;i<30;i++) await security.guard(new Request("https://eden.test",{headers:{origin:"https://eden.test"}}),"auth",1);
 await assert.rejects(()=>security.guard(new Request("https://eden.test",{headers:{origin:"https://evil.test"}}),"auth",1),e=>e.status===403);
});
test("legacy payment mutations never call the backend",async()=>{
 for(const file of ["set-status","attach-flow"]) {
  const route=load("app/api/orders/"+file+"/route.ts");
  assert.equal((await route.POST()).status,410);
 }
});
test("payment matching rejects underpayment, mismatched currency/order/token and non-paid status",()=>{
 const checkout=load("lib/checkout.ts",{"./strapi-admin":{},"./security":security,"./flow/sign":{flowSign:()=>""}});
 const order={documentId:"id",commerceOrder:"order",total:5000,flowToken:"token"};
 const payment={commerceOrder:"order",amount:5000,currency:"CLP",status:2};
 assert.equal(checkout.validPayment(order,payment,"token"),true);
 for(const changed of [{amount:1},{currency:"USD"},{commerceOrder:"other"},{status:1},{status:"unpaid"}])
  assert.equal(checkout.validPayment(order,{...payment,...changed},"token"),false);
 assert.equal(checkout.validPayment(order,payment,"other"),false);
});
test("order access cannot cross order identifiers or use a forged cookie",async()=>{
 jar.set("eden_checkout",security.signReceipt("checkout",{documentId:"mine",commerceOrder:"EDEN-mine"}));
 const checkout=load("lib/checkout.ts",{"./strapi-admin":{strapiAdminFetch:async()=>({data:{documentId:"mine",commerceOrder:"EDEN-mine"}})},"./security":security,"./flow/sign":{flowSign:()=>""}});
 assert.equal((await checkout.authorizedOrder("mine")).order.documentId,"mine");
 await assert.rejects(()=>checkout.authorizedOrder("other"),e=>e.status===403);
 jar.set("eden_checkout","forged");
 await assert.rejects(()=>checkout.authorizedOrder(),e=>e.status===403);
});
test("order creation ignores browser totals and prices, validates quantity and issues a scoped cookie",async()=>{
 const writes=[];
 const mockFetch=async(p,init)=>{
   if(p.startsWith("/api/variants?"))return {data:[{id:1,active:true,price:1000,stock:5,variantName:"Rojo",sku:"SKU",product:{productName:"Bolter",productName2:"Warhammer",category:{categoryName:"Geek"}}}]};
  writes.push({p,body:JSON.parse(init.body)});
  return {data:p==="/api/orders"?{id:1,documentId:"doc1"}:{id:2,documentId:"item1"}};
 };
 const route=load("app/api/orders/create/route.ts",{
   "@/lib/security":security,"@/lib/strapi-admin":{strapiAdminFetch:mockFetch},
   "@/lib/cart-product-details":load("lib/cart-product-details.ts"),
  "@/lib/shipping":load("lib/shipping.ts"),
  "next/headers":{cookies:async()=>({get:()=>undefined,set:(k,v)=>jar.set(k,v)})},
  "next/server":{NextResponse:Response},
 });
  const body={items:[{variantId:1,qty:2,unitPrice:1,productName:"Manipulado",productSubtitle:"Manipulado",categoryName:"Manipulado",variantName:"Manipulado"}],step02:{name:"Test",email:"test@example.com",rutBody:"12345678",rutDv:"9",phoneRest:"12345678"},step03:{region:"RM",comuna:"Santiago",calle:"Calle",numero:"1"},subtotal:2,shippingCost:0,total:2};
 const req=value=>new Request("https://eden.test/api/orders/create",{method:"POST",headers:{origin:"https://eden.test","content-type":"application/json"},body:JSON.stringify(value)});
 const response=await route.POST(req(body));assert.equal(response.status,200);
 assert.equal(writes[0].body.data.subtotal,2000);assert.equal(writes[0].body.data.shippingCost,2990);assert.equal(writes[0].body.data.total,4990);
  assert.equal(writes[1].body.data.unitPrice,1000);
  assert.equal(writes[1].body.data.productNameSnapshot,"Bolter");
  assert.equal(writes[1].body.data.variantNameSnapshot,"Rojo");
  assert.equal(writes[1].body.data.productSubtitleSnapshot,"Warhammer");
  assert.equal(writes[1].body.data.categoryNameSnapshot,"Geek");
  assert.equal(writes[1].body.data.orderItemName,"Bolter — Rojo x2");
 assert.equal(security.verifyReceipt("checkout",jar.get("eden_checkout")).documentId,"doc1");
 assert.equal((await route.POST(req({...body,items:[{variantId:1,qty:-1}]}))).status,400);
 assert.equal((await route.POST(req({...body,items:[{variantId:1,qty:6}]}))).status,409);
 assert.equal((await route.POST(req({...body,items:[{variantId:1,qty:1,printQuote:{quoteToken:"forged"}}]}))).status,403);
});
const backendFile=backendRoot+"/src/middlewares/eden-security.ts";
test("backend blocks direct private APIs, mail, query oracles, noncanonical paths and weak passwords",async()=>{
 const middleware=load(backendFile).default();
 function ctx(p,method="GET",body={},query={}){return {path:p,method,request:{body},query,get:()=>"",set:()=>{},throw:(status,message)=>{throw Object.assign(new Error(message),{status});}};}
 for(const c of [ctx("/api/orders"),ctx("/api/users/2","PUT"),ctx("/email","POST"),ctx("/order-dashboard/mailbox/send","POST"),ctx("/api/products","GET",{}, {where:{updatedBy:{password:"x"}}}),ctx("/API/ORDERS"),ctx("/api/auth/local/register","POST",{password:"short"})]) {
  await assert.rejects(()=>middleware(c,async()=>assert.fail("must not reach controller")));
 }
 let reached=false;await middleware(ctx("/api/products"),async()=>{reached=true;});assert.equal(reached,true);
 reached=false;const trusted=ctx("/api/orders");trusted.get=k=>k==="x-eden-internal"?process.env.EDEN_INTERNAL_SECRET:"";
 await middleware(trusted,async()=>{reached=true;});assert.equal(reached,true);
});
test("cart product identity handles missing data and avoids duplicate names",()=>{
 const {cartProductTitle,productCategoryName}=load("lib/cart-product-details.ts");
 assert.equal(cartProductTitle("Bolter","Rojo"),"Bolter — Rojo");
 assert.equal(cartProductTitle("Bolter","Bolter rojo"),"Bolter rojo");
 assert.equal(cartProductTitle("Bolter","bolter"),"Bolter");
 assert.equal(cartProductTitle(null,"Rojo"),"Rojo");
 assert.equal(productCategoryName({data:{attributes:{categoryName:"Geek"}}}),"Geek");
 assert.equal(productCategoryName(null),null);
});
test("registration requires consent, preserves phone and subscribes only after confirmation",async()=>{
 const middleware=load(backendFile).default();
 const originalFetch=global.fetch, originalStrapi=global.strapi, originalSecret=process.env.TURNSTILE_SECRET_KEY, originalFrontend=process.env.FRONTEND_URL;
 process.env.TURNSTILE_SECRET_KEY="test-secret";process.env.FRONTEND_URL="https://eden.test";
 let confirmed=false, created=0, optedIn=true;
 const subscriptions={findOne:async()=>null,create:async()=>{created++;}};
 global.strapi={
  store:()=>({get:async()=>({email_confirmation:true})}),
  db:{query:(name)=>name==="api::suscripcion.suscripcion"?subscriptions:{findOne:async()=>({id:7,email:"person@domain.cl",marketingOptIn:optedIn,confirmed})}},
  log:{error:()=>assert.fail("unexpected subscription error")}
 };
 global.fetch=async()=>({ok:true,json:async()=>({success:true,action:"register",hostname:"eden.test"})});
 const ctx=(path,body={},query={})=>({path,method:path.endsWith("email-confirmation")?"GET":"POST",request:{body},query,status:200,get:()=>"",set:()=>{},throw:(status,message)=>{throw Object.assign(new Error(message),{status});}});
 try {
   const base={username:"person@domain.cl",email:"person@domain.cl",password:"Secret",turnstileToken:"token",telefono:"+56912345678",marketingOptIn:true};
   await assert.rejects(()=>middleware(ctx("/api/auth/local/register",base),async()=>assert.fail()),e=>e.status===400);
   await assert.rejects(()=>middleware(ctx("/api/auth/local/register",{...base,acceptTerms:true,telefono:"abc"}),async()=>assert.fail()),e=>e.status===400);
   for(const password of ["short", "secret", "123456"]) {
    await assert.rejects(()=>middleware(ctx("/api/auth/local/register",{...base,acceptTerms:true,password}),async()=>assert.fail()),e=>e.status===400);
   }
   await middleware(ctx("/api/auth/local/register",{...base,acceptTerms:true,password:"áéíÓúñ"}),async()=>{});
   await middleware(ctx("/api/auth/local", {password:"secret"}),async()=>{});
  const registration=ctx("/api/auth/local/register",{...base,acceptTerms:true});
  await middleware(registration,async()=>{});
  assert.equal(registration.request.body.telefono,"+56912345678");
  assert.equal(registration.request.body.marketingOptIn,true);
  assert.ok(registration.request.body.termsAcceptedAt);
  assert.equal(created,0);
  await middleware(ctx("/api/auth/email-confirmation",{}, {confirmation:"token"}),async()=>{confirmed=true;});
  assert.equal(created,1);
  optedIn=false;created=0;confirmed=false;
  await middleware(ctx("/api/auth/email-confirmation",{}, {confirmation:"token"}),async()=>{confirmed=true;});
  assert.equal(created,0);
 } finally {
  global.fetch=originalFetch;global.strapi=originalStrapi;
  if(originalSecret===undefined)delete process.env.TURNSTILE_SECRET_KEY;else process.env.TURNSTILE_SECRET_KEY=originalSecret;
  if(originalFrontend===undefined)delete process.env.FRONTEND_URL;else process.env.FRONTEND_URL=originalFrontend;
 }
});
test("self-profile controller uses session ID and rejects role/password injection",async()=>{
 let update;
 global.strapi={db:{query:()=>({update:async data=>{update=data;}})}};
 const controller=load(backendRoot+"/src/api/account/controllers/account.ts").default;
 const ctx={state:{user:{id:7}},request:{body:{nombre:"Test"}},unauthorized:()=>{throw new Error("unauthorized");},badRequest:()=>{throw new Error("badRequest");}};
 await controller.profile(ctx);assert.equal(update.where.id,7);
 for(const body of [{userId:99,nombre:"X"},{role:1},{password:"evil"}]) {
  ctx.request.body=body;await assert.rejects(()=>controller.profile(ctx),/badRequest/);
 }
 delete global.strapi;
});

test("backend independently verifies Flow amounts and serializes repeat payment confirmations",async()=>{
 let paid=false,writes=0;
 const rows=()=>[{document_id:"doc",commerce_order:"order",total:5000,flow_token:"token",status_order:paid?"PAID":"PENDING_PAYMENT"}];
 const trx=()=>({where:()=>({forUpdate:async()=>rows(),update:async()=>{paid=true;writes++;}})});
 const strapi={db:{transaction:async cb=>cb({trx})},controller:()=>({sendSaleEmail:async()=>({ok:true})})};
 const controller=load(backendRoot+"/src/api/order/controllers/order.ts",{"@strapi/strapi":{factories:{createCoreController:(_uid,factory)=>factory({strapi})}}}).default;
 process.env.FLOW_API_BASE="https://sandbox.flow.cl/api";process.env.FLOW_API_KEY="test";process.env.FLOW_SECRET_KEY="test";
 const original=global.fetch;
 let amount=1;global.fetch=async()=>({ok:true,json:async()=>({status:2,commerceOrder:"order",currency:"CLP",amount})});
 const ctx={params:{documentId:"doc"},request:{body:{token:"token"}},throw:(status,msg)=>{throw Object.assign(new Error(msg),{status});},badRequest:()=>assert.fail()};
 try {
  await assert.rejects(()=>controller.confirmPayment(ctx),e=>e.status===409);assert.equal(writes,0);
  amount=5000;await controller.confirmPayment(ctx);await controller.confirmPayment(ctx);assert.equal(writes,1);
 }finally{global.fetch=original;}
});
test("sale email escapes injected markup and skips already sent notifications",async()=>{
 let sentAt=null;const sent=[];
 const trx=()=>({where:()=>({forUpdate:async()=>[],update:async data=>{sentAt=data.sale_email_sent_at;}})});
 const strapi={db:{transaction:async cb=>cb({trx}),query:()=>({findOne:async()=>({documentId:"doc",statusOrder:"PAID",saleEmailSentAt:sentAt,customerName:'<img src=x onerror=alert(1)>',order_items:[]})})},config:{get:()=>"owner@example.com"},plugin:()=>({service:()=>({send:async data=>sent.push(data)})})};
 const controller=load(backendRoot+"/src/api/order/controllers/order.ts",{"@strapi/strapi":{factories:{createCoreController:(_uid,factory)=>factory({strapi})}}}).default;
 const ctx={params:{documentId:"doc"},badRequest:()=>assert.fail(),notFound:()=>assert.fail()};
 await controller.sendSaleEmail(ctx);await controller.sendSaleEmail(ctx);
 assert.equal(sent.length,1);assert.ok(sent[0].html.includes("&lt;img"));assert.ok(!sent[0].html.includes("<img"));
});
