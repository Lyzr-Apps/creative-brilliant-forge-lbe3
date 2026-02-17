'use client'

import { useState, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { useLyzrAgentEvents } from '@/lib/lyzrAgentEvents'
import { AgentActivityPanel } from '@/components/AgentActivityPanel'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Loader2 } from 'lucide-react'
import { HiHandRaised } from 'react-icons/hi2'

const GREETER_AGENT_ID = '69945229996c2bb5082c61a0'

const THEME_VARS = {
  '--background': '0 0% 100%',
  '--foreground': '0 0% 9%',
  '--card': '0 0% 99%',
  '--card-foreground': '0 0% 9%',
  '--primary': '0 0% 9%',
  '--primary-foreground': '0 0% 98%',
  '--secondary': '0 0% 96%',
  '--secondary-foreground': '0 0% 9%',
  '--muted': '0 0% 94%',
  '--muted-foreground': '0 0% 45%',
  '--border': '0 0% 90%',
  '--destructive': '0 84% 60%',
  '--ring': '0 0% 9%',
  '--radius': '0.875rem',
  '--accent': '0 0% 96%',
  '--accent-foreground': '0 0% 9%',
  '--input': '0 0% 90%',
} as React.CSSProperties

const SAMPLE_GREETING = 'Hello there! Welcome aboard. It is wonderful to have you here. Wishing you a great day ahead!'

export default function Page() {
  const [greeting, setGreeting] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sampleData, setSampleData] = useState(false)
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [hasInteracted, setHasInteracted] = useState(false)

  const agentActivity = useLyzrAgentEvents(sessionId)

  const handleSayHi = useCallback(async () => {
    if (sampleData) return

    setLoading(true)
    setError(null)
    setGreeting(null)
    setHasInteracted(true)
    agentActivity.setProcessing(true)

    try {
      const result = await callAIAgent('Say hi', GREETER_AGENT_ID)

      if (result?.session_id) {
        setSessionId(result.session_id)
      }

      if (result?.success) {
        let parsed = result?.response?.result
        if (typeof parsed === 'string') {
          try {
            parsed = JSON.parse(parsed)
          } catch {
            // use as-is
          }
        }
        const greetingText =
          parsed?.greeting ??
          parsed?.text ??
          parsed?.message ??
          result?.response?.message ??
          'hi'
        setGreeting(String(greetingText))
      } else {
        setError('Something went wrong. Try again.')
      }
    } catch {
      setError('Something went wrong. Try again.')
    } finally {
      setLoading(false)
      agentActivity.setProcessing(false)
    }
  }, [sampleData, agentActivity])

  const displayGreeting = sampleData ? SAMPLE_GREETING : greeting
  const showCard = sampleData || hasInteracted

  return (
    <div
      style={THEME_VARS}
      className="min-h-screen bg-background font-sans"
    >
      {/* Gradient background layer */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background: 'linear-gradient(135deg, hsl(0 0% 99%) 0%, hsl(210 10% 98%) 35%, hsl(0 0% 98%) 70%, hsl(220 8% 99%) 100%)',
        }}
      />

      {/* Main content */}
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 py-12">
        {/* Sample Data Toggle -- top right */}
        <div className="fixed top-4 right-4 z-20 flex items-center gap-2">
          <Label
            htmlFor="sample-toggle"
            className="text-xs text-muted-foreground select-none"
            style={{ letterSpacing: '-0.01em' }}
          >
            Sample Data
          </Label>
          <Switch
            id="sample-toggle"
            checked={sampleData}
            onCheckedChange={(checked) => {
              setSampleData(checked)
              if (checked) {
                setError(null)
                setHasInteracted(true)
              }
            }}
          />
        </div>

        {/* App title */}
        <p
          className="text-xs font-medium tracking-widest uppercase text-muted-foreground mb-10"
          style={{ letterSpacing: '0.12em' }}
        >
          Hi Bot
        </p>

        {/* Say Hi Button */}
        <Button
          onClick={handleSayHi}
          disabled={loading}
          size="lg"
          className="h-14 px-10 text-base font-medium rounded-xl shadow-md transition-all duration-300 hover:shadow-lg hover:scale-105 active:scale-100"
          style={{ letterSpacing: '-0.01em' }}
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Saying hi...
            </>
          ) : (
            <>
              <HiHandRaised className="mr-2 h-5 w-5" />
              Say Hi
            </>
          )}
        </Button>

        {/* Greeting Card area */}
        <div className="mt-10 w-full max-w-md">
          {!showCard && (
            <p
              className="text-center text-sm text-muted-foreground"
              style={{ lineHeight: '1.55' }}
            >
              Click the button to get a greeting.
            </p>
          )}

          {showCard && (
            <Card
              className="border border-white/20 shadow-lg transition-all duration-500 ease-out"
              style={{
                background: 'rgba(255,255,255,0.75)',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                borderRadius: '0.875rem',
                border: '1px solid rgba(255,255,255,0.18)',
              }}
            >
              <CardContent className="p-8">
                {loading && !displayGreeting && (
                  <div className="flex flex-col items-center gap-3">
                    <div className="h-4 w-3/4 animate-pulse bg-muted rounded-lg" />
                    <div className="h-4 w-1/2 animate-pulse bg-muted rounded-lg" />
                  </div>
                )}

                {error && !displayGreeting && (
                  <p
                    className="text-center text-sm text-destructive"
                    style={{ lineHeight: '1.55' }}
                  >
                    {error}
                  </p>
                )}

                {displayGreeting && (
                  <p
                    className="text-center text-foreground text-base font-normal"
                    style={{ lineHeight: '1.55', letterSpacing: '-0.01em' }}
                  >
                    {displayGreeting}
                  </p>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Agent Activity Panel */}
        <div className="mt-8 w-full max-w-md">
          <AgentActivityPanel
            isConnected={agentActivity.isConnected}
            events={agentActivity.events}
            thinkingEvents={agentActivity.thinkingEvents}
            lastThinkingMessage={agentActivity.lastThinkingMessage}
            activeAgentId={agentActivity.activeAgentId}
            activeAgentName={agentActivity.activeAgentName}
            isProcessing={agentActivity.isProcessing}
            className="rounded-xl"
          />
        </div>

        {/* Agent Info */}
        <div className="mt-8 w-full max-w-md">
          <Card
            className="border-border/50 shadow-sm"
            style={{
              background: 'rgba(255,255,255,0.6)',
              backdropFilter: 'blur(8px)',
              borderRadius: '0.875rem',
            }}
          >
            <CardContent className="px-5 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-2 w-2 rounded-full bg-green-500 shrink-0" />
                  <div>
                    <p className="text-xs font-medium text-foreground" style={{ letterSpacing: '-0.01em' }}>
                      Greeter Agent
                    </p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      Returns a friendly greeting message
                    </p>
                  </div>
                </div>
                <Badge variant="secondary" className="text-[10px] font-normal px-2 py-0.5">
                  {loading ? 'Active' : 'Ready'}
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
