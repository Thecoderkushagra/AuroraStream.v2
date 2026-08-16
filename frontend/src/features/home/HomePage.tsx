import React from 'react';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Play, Sparkles, ShieldCheck, Zap, Layers, Server } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col gap-8 pb-12">
      {/* Hero Billboard Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#121215] via-[#18181b] to-[#09090b] border border-[#27272a] p-8 md:p-12 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl flex flex-col gap-5">
          <div className="flex items-center gap-2">
            <Badge variant="brand" className="gap-1.5 py-1 px-3">
              <Sparkles className="w-3.5 h-3.5 text-[#00d4ff]" />
              <span>Aurora Next-Gen Streaming Engine</span>
            </Badge>
            <Badge variant="success" className="py-1 px-3">
              Cluster v2.0 Healthy
            </Badge>
          </div>

          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Distributed Video Streaming, Reimagined for Scale.
          </h1>

          <p className="text-sm md:text-base text-[#d4d4d8] leading-relaxed max-w-2xl font-normal">
            Enterprise HLS multi-bitrate ABR delivery, sub-50ms fuzzy Elasticsearch candidate retrieval, and real-time Kafka decay ranking algorithms.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button
              variant="primary"
              size="lg"
              onClick={() => navigate('/explore')}
              className="gap-2.5"
            >
              <Play className="w-4 h-4 fill-black text-black" />
              <span>Explore Stream Catalog</span>
            </Button>

            <Button
              variant="ghost"
              size="lg"
              onClick={() => navigate('/studio')}
              className="gap-2"
            >
              <Zap className="w-4 h-4 text-sky-400" />
              <span>Creator Studio</span>
            </Button>
          </div>
        </div>
      </section>

      {/* System Design Token & Architecture Matrix */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">Active Microservices Topology</h2>
            <p className="text-xs text-[#71717a] mt-0.5">Distributed core backend services wired through Spring Cloud Gateway</p>
          </div>
          <Badge variant="default">7 Microservices Connected</Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Card interactive onClick={() => navigate('/explore')}>
            <CardHeader>
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mb-2">
                <Server className="w-5 h-5 text-blue-400" />
              </div>
              <CardTitle>Video Catalog & Ingestion</CardTitle>
              <CardDescription>Direct-to-storage presigned PUT ingestion bypassing JVM bottlenecks.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between text-xs py-1 border-b border-[#27272a]">
                <span className="text-[#71717a]">Ingestion Mode</span>
                <span className="font-semibold text-white">Direct MinIO S3</span>
              </div>
              <div className="flex items-center justify-between text-xs py-1 mt-1">
                <span className="text-[#71717a]">Dual-Write Safety</span>
                <span className="font-semibold text-emerald-400">Transactional Outbox</span>
              </div>
            </CardContent>
            <CardFooter>
              <Badge variant="active">Service :8082 Active</Badge>
              <span className="text-xs text-sky-400 font-semibold">Catalog API &rarr;</span>
            </CardFooter>
          </Card>

          <Card interactive onClick={() => navigate('/explore')}>
            <CardHeader>
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center mb-2">
                <Layers className="w-5 h-5 text-cyan-400" />
              </div>
              <CardTitle>Search & Autocomplete</CardTitle>
              <CardDescription>Elasticsearch 8 with custom Edge N-gram 2-20 analyzers.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between text-xs py-1 border-b border-[#27272a]">
                <span className="text-[#71717a]">Index</span>
                <span className="font-mono text-white">videos_v2</span>
              </div>
              <div className="flex items-center justify-between text-xs py-1 mt-1">
                <span className="text-[#71717a]">Suggestions</span>
                <span className="font-semibold text-sky-400">&lt; 50ms Edge N-gram</span>
              </div>
            </CardContent>
            <CardFooter>
              <Badge variant="active">Service :8085 Active</Badge>
              <span className="text-xs text-sky-400 font-semibold">Search API &rarr;</span>
            </CardFooter>
          </Card>

          <Card interactive onClick={() => navigate('/explore')}>
            <CardHeader>
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mb-2">
                <ShieldCheck className="w-5 h-5 text-purple-400" />
              </div>
              <CardTitle>2-Stage Recommendation</CardTitle>
              <CardDescription>Redis dynamic tag affinity learning & in-memory decay ranking.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between text-xs py-1 border-b border-[#27272a]">
                <span className="text-[#71717a]">Decay Model</span>
                <span className="font-mono text-white">e^(-0.015 &times; &Delta;t)</span>
              </div>
              <div className="flex items-center justify-between text-xs py-1 mt-1">
                <span className="text-[#71717a]">Heartbeat Learner</span>
                <span className="font-semibold text-emerald-400">Kafka Playback Bus</span>
              </div>
            </CardContent>
            <CardFooter>
              <Badge variant="active">Service :8086 Active</Badge>
              <span className="text-xs text-sky-400 font-semibold">Feed API &rarr;</span>
            </CardFooter>
          </Card>
        </div>
      </section>

      {/* Component Tokens Showcase */}
      <section className="bg-[#121215] border border-[#27272a] rounded-3xl p-8 flex flex-col gap-6">
        <div>
          <h2 className="text-lg font-bold text-white tracking-tight">Design Token & Primitive Validation</h2>
          <p className="text-xs text-[#71717a]">Strict compliance with Design.md specifications</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex flex-col gap-3">
            <span className="text-xs font-semibold text-[#a1a1aa] uppercase tracking-wider">Button Variants</span>
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary" size="sm">Primary Pill</Button>
              <Button variant="brand" size="sm">Brand Action</Button>
              <Button variant="secondary" size="sm">Secondary</Button>
              <Button variant="ghost" size="sm">Ghost Outline</Button>
              <Button variant="destructive" size="sm">Destructive</Button>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <span className="text-xs font-semibold text-[#a1a1aa] uppercase tracking-wider">Role & Status Badges</span>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="master_admin">master_admin</Badge>
              <Badge variant="admin">admin</Badge>
              <Badge variant="active">Active</Badge>
              <Badge variant="success">Transcoded</Badge>
              <Badge variant="brand">ABR 1080p</Badge>
              <Badge variant="deactivated">Deactivated</Badge>
            </div>
          </div>
        </div>

        <div className="max-w-md pt-2">
          <Input
            label="Quick Test Input"
            placeholder="Type something here to verify dark inset styles..."
            helperText="Dark inset surface #0d0d10 with subtle #27272a border and blue focus ring"
          />
        </div>
      </section>
    </div>
  );
};
