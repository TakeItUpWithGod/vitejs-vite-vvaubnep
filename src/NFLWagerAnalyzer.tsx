import React, { useState } from 'react';
import {
  TrendingUp,
  Shield,
  Target,
  Activity,
  AlertTriangle,
  CheckCircle,
  DollarSign
} from 'lucide-react';

type Wager = {
  id: number;
  wagerType: string;
  team: string;
  odds: string;
  marketProb: string;
  variance: string;
  userProb: string;
};

type VarianceTier = {
  tier: number;
  name: string;
  color: string;
  bg: string;
};

type ValueClass = {
  class: string;
  color: string;
  icon: string;
};

type AnalysisResult = {
  wager: Wager;
  varianceTier: VarianceTier;
  valueScore: string;
  valueClass: ValueClass;
  anchorCheck: boolean;
  anchorStrength: string;
  recommendation: string;
  actionItems: string[];
  riskFactors: string[];
  positionSize: string;
};

const NFLWagerAnalyzer: React.FC = () => {
  const [gameData, setGameData] = useState<{
    team1: string;
    team2: string;
    wagers: Wager[];
  }>({
    team1: '',
    team2: '',
    wagers: [
      {
        id: 1,
        wagerType: '',
        team: '',
        odds: '',
        marketProb: '',
        variance: '',
        userProb: ''
      }
    ]
  });

  const [analysis, setAnalysis] = useState<AnalysisResult[] | null>(null);

  const addWager = () => {
    setGameData({
      ...gameData,
      wagers: [
        ...gameData.wagers,
        {
          id: gameData.wagers.length + 1,
          wagerType: '',
          team: '',
          odds: '',
          marketProb: '',
          variance: '',
          userProb: ''
        }
      ]
    });
  };

  const removeWager = (id: number) => {
    setGameData({
      ...gameData,
      wagers: gameData.wagers.filter((w) => w.id !== id)
    });
  };

  const updateWager = (id: number, field: keyof Wager, value: string) => {
    setGameData({
      ...gameData,
      wagers: gameData.wagers.map((w) =>
        w.id === id ? { ...w, [field]: value } : w
      )
    });
  };

  const getVarianceTier = (variance: string): VarianceTier => {
    const v = parseFloat(variance);
    if (v >= 0.19 && v < 0.22)
      return { tier: 1, name: 'Low Variance', color: 'text-green-600', bg: 'bg-green-50' };
    if (v >= 0.22 && v < 0.23)
      return { tier: 2, name: 'Low-Mid Variance', color: 'text-blue-600', bg: 'bg-blue-50' };
    if (v >= 0.23 && v < 0.24)
      return { tier: 3, name: 'Mid Variance', color: 'text-yellow-600', bg: 'bg-yellow-50' };
    if (v >= 0.24 && v < 0.245)
      return { tier: 4, name: 'High-Mid Variance', color: 'text-orange-600', bg: 'bg-orange-50' };
    if (v >= 0.245 && v <= 0.25)
      return { tier: 5, name: 'High Variance', color: 'text-red-600', bg: 'bg-red-50' };
    return { tier: 0, name: 'Invalid', color: 'text-gray-600', bg: 'bg-gray-50' };
  };

  const calculateValueScore = (userProb: string, marketProb: string): string => {
    const up = parseFloat(userProb);
    const mp = parseFloat(marketProb);
    if (isNaN(up) || isNaN(mp) || mp === 0) return '0';
    return ((up - mp) / mp * 100).toFixed(2);
  };

  const getValueClassification = (valueScore: string): ValueClass => {
    const vs = parseFloat(valueScore);
    if (vs > 10) return { class: 'Premium Edge', color: 'text-purple-700', icon: '🔥' };
    if (vs > 8) return { class: 'Strong Value', color: 'text-green-700', icon: '⭐' };
    if (vs >= 4) return { class: 'Moderate Value', color: 'text-blue-700', icon: '✓' };
    if (vs >= 1) return { class: 'Marginal Value', color: 'text-yellow-700', icon: '~' };
    if (vs >= -1) return { class: 'No Value', color: 'text-gray-600', icon: '−' };
    return { class: 'Negative Value', color: 'text-red-700', icon: '✗' };
  };

  const isAnchor = (wager: Wager, valueScore: string): boolean => {
    const mp = parseFloat(wager.marketProb);
    const up = parseFloat(wager.userProb);
    const v = parseFloat(wager.variance);
    const vs = parseFloat(valueScore);
    return v <= 0.235 && mp >= 58 && vs >= 3 && up >= 60;
  };

  const getAnchorStrength = (valueScore: string): string => {
    const vs = parseFloat(valueScore);
    if (vs > 8) return 'Elite Anchor';
    if (vs >= 5) return 'Strong Anchor';
    if (vs >= 3) return 'Viable Anchor';
    return 'Not Anchor';
  };

  const analyzeWagers = () => {
    const results: AnalysisResult[] = gameData.wagers
      .map((wager) => {
        if (!wager.marketProb || !wager.variance || !wager.userProb) return null;

        const varianceTier = getVarianceTier(wager.variance);
        const valueScore = calculateValueScore(wager.userProb, wager.marketProb);
        const valueClass = getValueClassification(valueScore);
        const anchorCheck = isAnchor(wager, valueScore, varianceTier);
        const anchorStrength = getAnchorStrength(valueScore);

        let recommendation = '';
        let actionItems: string[] = [];
        let riskFactors: string[] = [];
        let positionSize = '';

        if (anchorCheck) {
          recommendation = `This is an ${anchorStrength.toUpperCase()} (+${valueScore}%).`;
          actionItems = ['Use as Anchor wager', 'Great parlay leg', 'Monitor for protection'];
          positionSize = anchorStrength === 'Elite Anchor' ? '1.25-1.5u' : '1.0u';
          riskFactors = ['Variance still allows for upsets', 'Check injuries/lineups'];
        } else if (parseFloat(valueScore) >= 5) {
          recommendation = `Strong Value (+${valueScore}%) with variance ${varianceTier.name}.`;
          actionItems = ['Standard value play', 'Position: 1u'];
          positionSize = '1.0u';
          riskFactors = ['Variance normal', 'Watch line moves'];
        } else if (parseFloat(valueScore) >= 1) {
          recommendation = `Marginal Value (+${valueScore}%).`;
          actionItems = ['Small stake only', 'Max 0.5u'];
          positionSize = '0.25-0.5u';
          riskFactors = ['Edge too small', 'Juice may kill profit'];
        } else {
          recommendation = 'No actionable edge. PASS.';
          actionItems = ['Skip this bet'];
          positionSize = 'No Play';
          riskFactors = ['Market efficient'];
        }

        return {
          wager,
          varianceTier,
          valueScore,
          valueClass,
          anchorCheck,
          anchorStrength,
          recommendation,
          actionItems,
          riskFactors,
          positionSize
        };
      })
      .filter((r): r is AnalysisResult => r !== null);

    setAnalysis(results);
  };

  const resetForm = () => {
    setGameData({
      team1: '',
      team2: '',
      wagers: [
        {
          id: 1,
          wagerType: '',
          team: '',
          odds: '',
          marketProb: '',
          variance: '',
          userProb: ''
        }
      ]
    });
    setAnalysis(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-bold mb-6 flex items-center gap-3">
          <Activity className="text-blue-600" size={36} />
          NFL Wager Analyzer
        </h1>

        {/* Teams */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <input
            type="text"
            value={gameData.team1}
            onChange={(e) => setGameData({ ...gameData, team1: e.target.value })}
            placeholder="Team 1 (Away)"
            className="px-4 py-2 border rounded"
          />
          <input
            type="text"
            value={gameData.team2}
            onChange={(e) => setGameData({ ...gameData, team2: e.target.value })}
            placeholder="Team 2 (Home)"
            className="px-4 py-2 border rounded"
          />
        </div>

        {/* Wagers */}
        {gameData.wagers.map((wager, idx) => (
          <div key={wager.id} className="bg-white p-4 mb-4 rounded shadow">
            <h3 className="font-semibold mb-2">Wager #{idx + 1}</h3>
            <input
              type="text"
              value={wager.team}
              onChange={(e) => updateWager(wager.id, 'team', e.target.value)}
              placeholder="Team/Side"
              className="px-2 py-1 border rounded w-full mb-2"
            />
            <input
              type="text"
              value={wager.odds}
              onChange={(e) => updateWager(wager.id, 'odds', e.target.value)}
              placeholder="Odds (e.g., -170)"
              className="px-2 py-1 border rounded w-full mb-2"
            />
            <input
              type="number"
              step="0.1"
              value={wager.marketProb}
              onChange={(e) => updateWager(wager.id, 'marketProb', e.target.value)}
              placeholder="Market Prob (%)"
              className="px-2 py-1 border rounded w-full mb-2"
            />
            <input
              type="number"
              step="0.001"
              value={wager.variance}
              onChange={(e) => updateWager(wager.id, 'variance', e.target.value)}
              placeholder="Variance"
              className="px-2 py-1 border rounded w-full mb-2"
            />
            <input
              type="number"
              step="0.1"
              value={wager.userProb}
              onChange={(e) => updateWager(wager.id, 'userProb', e.target.value)}
              placeholder="Your Prob (%)"
              className="px-2 py-1 border rounded w-full"
            />
            {gameData.wagers.length > 1 && (
              <button onClick={() => removeWager(wager.id)} className="text-red-600 mt-2">
                Remove
              </button>
            )}
          </div>
        ))}

        {/* Buttons */}
        <div className="flex gap-3 mb-6">
          <button onClick={addWager} className="px-4 py-2 bg-slate-600 text-white rounded">
            + Add Wager
          </button>
          <button onClick={analyzeWagers} className="px-4 py-2 bg-blue-600 text-white rounded">
            Analyze
          </button>
          <button onClick={resetForm} className="px-4 py-2 bg-gray-500 text-white rounded">
            Reset
          </button>
        </div>

        {/* Results */}
        {analysis && (
          <div>
            {analysis.map((result, idx) => (
              <div key={idx} className="bg-white p-6 mb-6 rounded shadow">
                <h3 className="text-xl font-bold mb-2">
                  {result.wager.team} {result.wager.wagerType} ({result.wager.odds})
                </h3>
                <p>{result.recommendation}</p>
                <p className="mt-2 font-semibold">Position Size: {result.positionSize}</p>
                <p className="mt-2 font-semibold">Action Items:</p>
                <ul className="list-disc ml-6">
                  {result.actionItems.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
                <p className="mt-2 font-semibold">Risks:</p>
                <ul className="list-disc ml-6">
                  {result.riskFactors.map((risk, i) => (
                    <li key={i}>{risk}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default NFLWagerAnalyzer;