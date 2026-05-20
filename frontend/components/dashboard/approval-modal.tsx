'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'

interface ApprovalModalProps {
  onApprove: () => void
  loading: boolean
}

export function ApprovalModal({ onApprove, loading }: ApprovalModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <Card className="mx-4 max-w-lg">
        <CardHeader>
          <CardTitle>Ready to build?</CardTitle>
          <CardDescription>
            Review the research above. If everything looks good, we will:
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex items-start gap-2">
            <span className="text-blue-400">1.</span>
            <span>Generate a customized landing page with your brand</span>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-blue-400">2.</span>
            <span>Deploy to Cloudflare Pages with a live URL</span>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-blue-400">3.</span>
            <span>Show you the final result</span>
          </div>
          <p className="pt-2 text-xs text-muted-foreground">
            You can reject and refine the idea at any point.
          </p>
        </CardContent>
        <CardFooter className="gap-2">
          <Button variant="outline" onClick={() => window.history.back()}>
            Cancel
          </Button>
          <Button onClick={onApprove} disabled={loading}>
            {loading ? 'Building...' : 'Approve & Deploy'}
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
