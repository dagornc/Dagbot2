import React, { useMemo, useEffect } from 'react';
import {
    ReactFlow,
    Background,
    Controls,
    type Node as FlowNode,
    type Edge as FlowEdge,
    MarkerType,
    useNodesState,
    useEdgesState,
    Position,
    Handle,
} from '@xyflow/react';
import { ReactFlowProvider } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { cn } from '@/lib/utils';
import { Sparkles, MessageSquare } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface Message {
    role: string;
    persona_id?: string | null;
    content: string;
    timestamp: string;
    _streamId?: string;
}

interface Persona {
    id: string;
    name: string;
    role: string;
    avatar_url: string;
    is_orchestrator?: boolean;
}

interface ArenaGraphProps {
    messages: Message[];
    personas: Persona[];
    isThinking?: boolean;
}

const PersonaNode = ({ data }: { data: any }) => {
    return (
        <div className={cn(
            "relative p-4 rounded-[2rem] border min-w-[200px] shadow-2xl backdrop-blur-3xl transition-all duration-500",
            data.isActive
                ? "bg-primary/20 border-primary/50 shadow-[0_0_30px_rgba(0,123,255,0.4)] scale-105"
                : "bg-background/80 border-white/10 grayscale-[0.3]"
        )}>
            <Handle type="target" position={Position.Top} className="opacity-0" />
            <div className="flex flex-col items-center gap-3 text-center">
                <div className="relative">
                    {data.avatar_url ? (
                        <img src={data.avatar_url} alt={data.name} className="w-16 h-16 rounded-full object-cover border-2 border-white/10" />
                    ) : (
                        <div className="w-16 h-16 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-xl border-2 border-primary/30">
                            {data.name?.slice(0, 2).toUpperCase()}
                        </div>
                    )}
                    {data.isActive && (
                        <span className="absolute -bottom-1 -right-1 flex h-4 w-4">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-4 w-4 bg-green-500"></span>
                        </span>
                    )}
                </div>
                <div>
                    <h3 className="font-bold text-sm text-foreground">{data.name}</h3>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-widest">{data.role}</p>
                </div>
                {data.lastMessage && (
                    <div className="mt-2 text-xs text-foreground/80 italic p-3 bg-black/20 rounded-xl line-clamp-3 w-full border border-white/5 relative">
                        <MessageSquare className="w-3 h-3 absolute top-2 right-2 opacity-30" />
                        "{data.lastMessage}"
                    </div>
                )}
            </div>
            <Handle type="source" position={Position.Bottom} className="opacity-0" />
        </div>
    );
};

const nodeTypes = {
    persona: PersonaNode,
};

export const ArenaGraph: React.FC<ArenaGraphProps> = ({ messages, personas, isThinking }) => {
    const { t } = useTranslation();
    const [nodes, setNodes, onNodesChange] = useNodesState<FlowNode>([]);
    const [edges, setEdges, onEdgesChange] = useEdgesState<FlowEdge>([]);

    // Determine the active persona based on the last message or thinking state
    const activePersonaId = useMemo(() => {
        if (isThinking && messages.length > 0 && messages[messages.length - 1].content === "") {
            // Streaming just started
            return messages[messages.length - 1].persona_id;
        }
        if (messages.length > 0) {
            return messages[messages.length - 1].persona_id;
        }
        return null;
    }, [messages, isThinking]);

    useEffect(() => {
        const orchestrator = personas.find(p => p.is_orchestrator) || personas[0];
        const participants = personas.filter(p => p.id !== orchestrator.id);

        const newNodes: FlowNode[] = [];
        const newEdges: FlowEdge[] = [];

        // Orchestrator Node (Center Top)
        if (orchestrator) {
            const orchLastMsg = [...messages].reverse().find(m => m.persona_id === orchestrator.id);
            newNodes.push({
                id: orchestrator.id,
                type: 'persona',
                position: { x: 0, y: 0 },
                data: {
                    ...orchestrator,
                    isActive: activePersonaId === orchestrator.id,
                    lastMessage: orchLastMsg?.content
                }
            });
        }

        // Participant Nodes (Circle or Arc layout below)
        const radius = 350;
        const centerX = 0;
        const centerY = 300;

        participants.forEach((p, index) => {
            const angle = (Math.PI / (participants.length + 1)) * (index + 1);
            const x = centerX + radius * Math.cos(angle);
            const y = centerY + radius * Math.sin(angle) * 0.5;

            const lastMsg = [...messages].reverse().find(m => m.persona_id === p.id);

            newNodes.push({
                id: p.id,
                type: 'persona',
                position: { x, y },
                data: {
                    ...p,
                    isActive: activePersonaId === p.id,
                    lastMessage: lastMsg?.content
                }
            });

            // Connect everyone to orchestrator visually
            if (orchestrator) {
                newEdges.push({
                    id: `e-${orchestrator.id}-${p.id}`,
                    source: orchestrator.id,
                    target: p.id,
                    animated: activePersonaId === p.id || activePersonaId === orchestrator.id,
                    style: { stroke: (activePersonaId === p.id || activePersonaId === orchestrator.id) ? 'rgb(var(--primary))' : 'rgba(255,255,255,0.1)', strokeWidth: 2 },
                    markerEnd: {
                        type: MarkerType.ArrowClosed,
                        color: (activePersonaId === p.id || activePersonaId === orchestrator.id) ? 'rgb(var(--primary))' : 'rgba(255,255,255,0.1)',
                    }
                });
            }
        });

        setNodes(newNodes);
        setEdges(newEdges);
    }, [messages, personas, activePersonaId, setNodes, setEdges]);

    return (
        <ReactFlowProvider>
            <div style={{ width: '100%', height: '65vh', minHeight: '500px' }} className="relative glass-card shadow-[0_15px_50px_-10px_rgba(0,0,0,0.5)] overflow-hidden ring-1 ring-white/5 rounded-3xl">
                <ReactFlow
                    nodes={nodes}
                    edges={edges}
                    onNodesChange={onNodesChange}
                    onEdgesChange={onEdgesChange}
                    nodeTypes={nodeTypes}
                    fitView
                    fitViewOptions={{ padding: 0.3 }}
                    className="bg-background/40"
                >
                    <Background color="rgba(255,255,255,0.05)" gap={20} />
                    <Controls className="!bg-background/80 !border-white/10 !fill-foreground" />
                </ReactFlow>

                {isThinking && (
                    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-50 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="relative overflow-hidden border border-white/10 bg-white/5 dark:bg-black/20 rounded-full px-5 py-2.5 backdrop-blur-xl shadow-[0_8px_32px_0_rgba(0,0,0,0.12)] flex items-center gap-3">
                            <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-primary/20 to-primary/10 animate-gradient-x mix-blend-overlay"></div>
                            <Sparkles className="h-4 w-4 text-primary animate-pulse" />
                            <span className="text-xs font-medium tracking-widest text-foreground/80 uppercase">
                                {t('orchestrator_working', 'Analyse contextuelle...')}
                            </span>
                        </div>
                    </div>
                )}
            </div>
        </ReactFlowProvider>
    );
};
