import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Download, Share2, ChevronDown, ExternalLink } from 'lucide-react';

interface ResultsTabsProps {
  analysisResult: any;
  isLoading: boolean;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export default function ResultsTabs({ analysisResult, isLoading, activeTab, onTabChange }: ResultsTabsProps) {
  const [showAllArticles, setShowAllArticles] = useState(false);

  if (isLoading || !analysisResult) {
    return (
      <section>
        <Card className="bg-surface shadow-sm border border-gray-200">
          <CardContent className="p-6">
            <Skeleton className="h-8 w-64 mb-4" />
            <div className="space-y-4">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          </CardContent>
        </Card>
      </section>
    );
  }

  const { analysis, reports, newsArticles, summary } = analysisResult;

  const tabs = [
    { id: 'news', label: 'News Summary' },
    { id: 'bullish', label: 'Bull Case Report' },
    { id: 'bearish', label: 'Bear Case Report' },
    { id: 'risk', label: 'Risk Assessment' },
    { id: 'trader', label: 'Final Recommendation' },
  ];

  const handleExport = async () => {
    try {
      const response = await fetch(`/api/analysis/${analysis.id}/export`);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `analysis-${analysis.id}.md`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  const getSentimentBadge = (sentiment: string) => {
    switch (sentiment) {
      case 'bullish':
        return <Badge className="bg-green-100 text-green-800">Bullish</Badge>;
      case 'bearish':
        return <Badge className="bg-red-100 text-red-800">Bearish</Badge>;
      default:
        return <Badge className="bg-yellow-100 text-yellow-800">Neutral</Badge>;
    }
  };

  const getImpactText = (impact: string) => {
    return impact.charAt(0).toUpperCase() + impact.slice(1);
  };

  const renderNewsTab = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            {analysis.currencyPair} Analysis - {analysis.eventCategory}
          </h3>
          <p className="text-sm text-gray-500">
            Generated on {new Date(analysis.createdAt).toLocaleString()} • {newsArticles.length} news sources analyzed
          </p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="mr-1 h-3 w-3" />
            Export PDF
          </Button>
          <Button variant="outline" size="sm">
            <Share2 className="mr-1 h-3 w-3" />
            Share
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="text-2xl font-bold text-success">{summary.bullishSentiment}%</div>
          <div className="text-sm text-green-600">Bullish Sentiment</div>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="text-2xl font-bold text-error">{summary.bearishSentiment}%</div>
          <div className="text-sm text-red-600">Bearish Sentiment</div>
        </div>
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="text-2xl font-bold text-warning">{summary.riskLevel}</div>
          <div className="text-sm text-yellow-600">Risk Level</div>
        </div>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="text-2xl font-bold text-primary">{summary.confidenceScore}%</div>
          <div className="text-sm text-blue-600">Confidence Score</div>
        </div>
      </div>

      {/* News Articles */}
      <div className="space-y-4">
        <h4 className="text-md font-semibold text-gray-900">Key News Articles</h4>
        
        {newsArticles.slice(0, showAllArticles ? newsArticles.length : 3).map((article: any, index: number) => (
          <div key={index} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
            <div className="flex justify-between items-start mb-2">
              <h5 className="font-medium text-gray-900">{article.title}</h5>
              <span className="text-xs text-gray-500">
                {new Date(article.publishedAt).toLocaleTimeString()}
              </span>
            </div>
            <p className="text-sm text-gray-600 mb-2">{article.content.substring(0, 200)}...</p>
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-500">{article.source} • Financial Markets</span>
              <div className="flex items-center space-x-2">
                {getSentimentBadge(article.sentiment)}
                <span className="text-xs text-gray-400">Impact: {getImpactText(article.impact)}</span>
                <Button variant="ghost" size="sm" asChild>
                  <a href={article.url} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </Button>
              </div>
            </div>
          </div>
        ))}

        {newsArticles.length > 3 && (
          <Button 
            variant="ghost" 
            className="w-full" 
            onClick={() => setShowAllArticles(!showAllArticles)}
          >
            <ChevronDown className={`mr-2 h-4 w-4 ${showAllArticles ? 'rotate-180' : ''}`} />
            {showAllArticles ? 'Show Less' : `Load More Articles (${newsArticles.length - 3} remaining)`}
          </Button>
        )}
      </div>
    </div>
  );

  const renderAgentReport = (agentType: string) => {
    const report = reports[agentType];
    if (!report) {
      return <div className="text-center py-8 text-gray-500">Report not available yet</div>;
    }

    try {
      const data = JSON.parse(report.content);
      
      switch (agentType) {
        case 'bullish':
          return (
            <div className="space-y-6">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h4 className="font-semibold text-green-800 mb-2">Executive Summary</h4>
                <p className="text-green-700">{data.executiveSummary}</p>
              </div>
              
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Key Bullish Factors</h4>
                <ul className="space-y-2">
                  {data.keyBullishFactors?.map((factor: string, index: number) => (
                    <li key={index} className="flex items-start">
                      <span className="w-2 h-2 bg-success rounded-full mt-2 mr-3 flex-shrink-0"></span>
                      <span className="text-gray-700">{factor}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Technical Analysis</h4>
                  <p className="text-gray-700">{data.technicalAnalysis}</p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Target & Confidence</h4>
                  <p className="text-gray-700">Target: {data.targetPrice}</p>
                  <p className="text-gray-700">Confidence: {data.confidence}</p>
                </div>
              </div>
            </div>
          );

        case 'bearish':
          return (
            <div className="space-y-6">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <h4 className="font-semibold text-red-800 mb-2">Executive Summary</h4>
                <p className="text-red-700">{data.executiveSummary}</p>
              </div>
              
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Key Bearish Factors</h4>
                <ul className="space-y-2">
                  {data.keyBearishFactors?.map((factor: string, index: number) => (
                    <li key={index} className="flex items-start">
                      <span className="w-2 h-2 bg-error rounded-full mt-2 mr-3 flex-shrink-0"></span>
                      <span className="text-gray-700">{factor}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Technical Analysis</h4>
                  <p className="text-gray-700">{data.technicalAnalysis}</p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Target & Confidence</h4>
                  <p className="text-gray-700">Target: {data.targetPrice}</p>
                  <p className="text-gray-700">Confidence: {data.confidence}</p>
                </div>
              </div>
            </div>
          );

        case 'risk':
          return (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
                  <div className="text-lg font-semibold text-warning">{data.overallRiskAssessment}</div>
                  <div className="text-sm text-yellow-600">Overall Risk</div>
                </div>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                  <div className="text-lg font-semibold text-primary">{data.recommendedPosition}</div>
                  <div className="text-sm text-blue-600">Position Type</div>
                </div>
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-center">
                  <div className="text-lg font-semibold text-gray-700">{data.maxExposure}</div>
                  <div className="text-sm text-gray-600">Max Exposure</div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Critical Risks</h4>
                <ul className="space-y-2">
                  {data.criticalRisks?.map((risk: string, index: number) => (
                    <li key={index} className="flex items-start">
                      <span className="w-2 h-2 bg-warning rounded-full mt-2 mr-3 flex-shrink-0"></span>
                      <span className="text-gray-700">{risk}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Risk Mitigation Tactics</h4>
                <ul className="space-y-2">
                  {data.riskMitigationTactics?.map((tactic: string, index: number) => (
                    <li key={index} className="flex items-start">
                      <span className="w-2 h-2 bg-primary rounded-full mt-2 mr-3 flex-shrink-0"></span>
                      <span className="text-gray-700">{tactic}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );

        case 'trader':
          return (
            <div className="space-y-6">
              <div className={`border rounded-lg p-6 ${
                data.recommendation === 'BUY' ? 'bg-green-50 border-green-200' :
                data.recommendation === 'SELL' ? 'bg-red-50 border-red-200' :
                'bg-yellow-50 border-yellow-200'
              }`}>
                <div className="text-center">
                  <div className={`text-3xl font-bold mb-2 ${
                    data.recommendation === 'BUY' ? 'text-success' :
                    data.recommendation === 'SELL' ? 'text-error' :
                    'text-warning'
                  }`}>
                    {data.recommendation}
                  </div>
                  <div className="text-lg font-medium text-gray-700">
                    Confidence: {data.confidence}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold text-gray-900 mb-3">Trade Setup</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Entry Price:</span>
                      <span className="font-medium">{data.entryPrice}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Target Price:</span>
                      <span className="font-medium">{data.targetPrice}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Stop Loss:</span>
                      <span className="font-medium">{data.stopLoss}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Risk/Reward:</span>
                      <span className="font-medium">{data.riskReward}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-gray-900 mb-3">Position Details</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Position Size:</span>
                      <span className="font-medium">{data.positionSize}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Timeframe:</span>
                      <span className="font-medium">{data.timeframe}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Reasoning</h4>
                <p className="text-gray-700 bg-gray-50 p-4 rounded-lg">{data.reasoning}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold text-success mb-3">Key Bullish Points</h4>
                  <ul className="space-y-1">
                    {data.keyBullishPoints?.map((point: string, index: number) => (
                      <li key={index} className="flex items-start">
                        <span className="w-2 h-2 bg-success rounded-full mt-2 mr-3 flex-shrink-0"></span>
                        <span className="text-sm text-gray-700">{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold text-error mb-3">Key Bearish Points</h4>
                  <ul className="space-y-1">
                    {data.keyBearishPoints?.map((point: string, index: number) => (
                      <li key={index} className="flex items-start">
                        <span className="w-2 h-2 bg-error rounded-full mt-2 mr-3 flex-shrink-0"></span>
                        <span className="text-sm text-gray-700">{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          );

        default:
          return <div className="text-center py-8 text-gray-500">Report format not supported</div>;
      }
    } catch (error) {
      return (
        <div className="bg-gray-50 rounded-lg p-4">
          <pre className="text-sm text-gray-700 whitespace-pre-wrap">{report.content}</pre>
        </div>
      );
    }
  };

  return (
    <section>
      <Card className="bg-surface shadow-sm border border-gray-200">
        {/* Tab Headers */}
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6" aria-label="Tabs">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`border-b-2 py-4 px-1 text-sm font-medium ${
                  activeTab === tab.id
                    ? 'border-primary text-primary'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <CardContent className="p-6">
          {activeTab === 'news' && renderNewsTab()}
          {activeTab !== 'news' && renderAgentReport(activeTab)}
        </CardContent>
      </Card>
    </section>
  );
}
