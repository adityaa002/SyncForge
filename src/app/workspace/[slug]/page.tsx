import {WorkspaceClient} from "@/components/workspace-client";
export default async function WorkspacePage({params}:{params:Promise<{slug:string}>}){const {slug}=await params;return <WorkspaceClient slug={slug}/>;}
