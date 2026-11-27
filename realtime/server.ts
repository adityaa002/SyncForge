import "dotenv/config";
import { Server } from "@hocuspocus/server";
import { createClient } from "@supabase/supabase-js";
import * as Y from "yjs";
const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
const key=process.env.SUPABASE_SERVICE_ROLE_KEY;
if(!url||!key)throw new Error("Realtime service requires Supabase URL and service role key.");
const supabase=createClient(url,key,{auth:{persistSession:false}});
function workspaceIdFromName(documentName:string){const id=documentName.replace(/^workspace-/,"");if(!/^[0-9a-f-]{36}$/i.test(id))throw new Error("Invalid workspace identifier");return id;}
const server=Server.configure({
  port:Number(process.env.REALTIME_PORT||1234),
  async onAuthenticate({token,documentName,connection}){
    if(!token)throw new Error("Authentication required");
    const {data:{user},error}=await supabase.auth.getUser(token);
    if(error||!user)throw new Error("Invalid session");
    const workspaceId=workspaceIdFromName(documentName);
    const {data:workspace}=await supabase.from("workspaces").select("id,owner_id,expires_at").eq("id",workspaceId).maybeSingle();
    if(!workspace)throw new Error("Workspace not found");
    if(workspace.expires_at && new Date(workspace.expires_at).getTime()<Date.now())throw new Error("Workspace expired");
    let role="owner";
    if(workspace.owner_id!==user.id){
      const {data:member}=await supabase.from("workspace_members").select("role").eq("workspace_id",workspaceId).eq("user_id",user.id).maybeSingle();
      if(!member)throw new Error("Not a workspace member");
      role=member.role;
    }
    connection.readOnly = role === "viewer";
    return {user:{id:user.id,email:user.email,role,workspaceId}};
  },
  async onLoadDocument({documentName,document}){
    const workspaceId=workspaceIdFromName(documentName);
    const {data,error}=await supabase.from("workspace_documents").select("state_base64").eq("workspace_id",workspaceId).eq("document_name","main").maybeSingle();
    if(error)throw error;
    if(data?.state_base64){const bytes=Buffer.from(data.state_base64,"base64");Y.applyUpdate(document,new Uint8Array(bytes));}
    return document;
  },
  async onStoreDocument({documentName,document}){
    const workspaceId=workspaceIdFromName(documentName);
    const state=Buffer.from(Y.encodeStateAsUpdate(document)).toString("base64");
    const {error}=await supabase.from("workspace_documents").upsert({workspace_id:workspaceId,document_name:"main",state_base64:state,updated_at:new Date().toISOString()},{onConflict:"workspace_id,document_name"});
    if(error)throw error;
  }
});
server.listen();
console.log(`SyncForge realtime server listening on :${process.env.REALTIME_PORT||1234}`);
