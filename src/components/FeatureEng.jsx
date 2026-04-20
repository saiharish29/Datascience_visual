// src/components/FeatureEng.jsx
// Feature Engineering and K-Fold Cross-Validation — the bridge between raw data and good models

import { useState, useMemo } from 'react'
import {
  BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell
} from 'recharts'
import { ELI5Toggle, Annotation, MetricCard, Slider, Card, MetricExplainer, ExpandableMetrics } from './UI'

/* ═══════════════════════════════════════════════
   FEATURE ENGINEERING
═══════════════════════════════════════════════ */

// Raw feature importances without engineering
const RAW_FEATURES = [
  { name: 'size_sqft', importance: 0.42, type: 'raw', good: true },
  { name: 'bedrooms',  importance: 0.15, type: 'raw', good: true },
  { name: 'zip_code',  importance: 0.08, type: 'raw', good: false },
  { name: 'list_date', importance: 0.04, type: 'raw', good: false },
  { name: 'garage',    importance: 0.06, type: 'raw', good: true },
  { name: 'age_years', importance: 0.25, type: 'raw', good: true },
]

const ENGINEERED_FEATURES = [
  { name: 'size_sqft',       importance: 0.35, type: 'raw',         good: true },
  { name: 'bedrooms',        importance: 0.12, type: 'raw',         good: true },
  { name: 'age_years',       importance: 0.18, type: 'raw',         good: true },
  { name: 'price_per_sqft',  importance: 0.52, type: 'engineered',  good: true },
  { name: 'rooms_per_floor', importance: 0.28, type: 'engineered',  good: true },
  { name: 'log_size',        importance: 0.22, type: 'engineered',  good: true },
  { name: 'age_bucket',      importance: 0.19, type: 'engineered',  good: true },
  { name: 'garage',          importance: 0.07, type: 'raw',         good: true },
]

export function FeatureEngineering() {
  const [showEngineered, setShowEngineered] = useState(false)

  const features  = showEngineered ? ENGINEERED_FEATURES : RAW_FEATURES
  const modelAccRaw = 0.76
  const modelAccEng = 0.91

  return (
    <div>
      <ELI5Toggle>
        You want to predict if someone will buy ice cream. Raw features: temperature (°C), time (seconds since epoch).
        Engineered features: "is it hot?" (temp &gt; 28), "is it weekend?", "heat index". Same data — but expressed
        in a way the model can actually use! Feature engineering = translating data into model-friendly language. 🧊
      </ELI5Toggle>

      <Annotation>
        <strong>In industry, feature engineering accounts for 60–80% of model performance gains</strong> — far more
        than switching between algorithms. A great feature set with a simple model beats a bad feature set with a
        complex model every time.
      </Annotation>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
        <div>
          <div className="flex gap-3 mb-4">
            <button onClick={() => setShowEngineered(false)}
              className={`px-4 py-2 rounded-xl text-sm font-bold border transition-all ${
                !showEngineered ? 'bg-purple-600 text-white border-purple-600' : 'bg-white text-gray-600 border-gray-200'
              }`}>
              Raw Features
            </button>
            <button onClick={() => setShowEngineered(true)}
              className={`px-4 py-2 rounded-xl text-sm font-bold border transition-all ${
                showEngineered ? 'bg-teal-600 text-white border-teal-600' : 'bg-white text-gray-600 border-gray-200'
              }`}>
              + Engineered Features
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-4">
            <MetricCard value={`${Math.round(modelAccRaw * 100)}%`}  label="Model Accuracy — Raw"        color="red"    />
            <MetricCard value={`${Math.round((showEngineered ? modelAccEng : modelAccRaw) * 100)}%`}
              label={showEngineered ? 'Model Accuracy — Engineered' : 'After Engineering'}
              color={showEngineered ? 'green' : 'purple'} />
          </div>

          {showEngineered && (
            <div className="p-3 bg-green-50 border border-green-200 rounded-xl text-sm text-green-700 mb-3">
              🚀 +{Math.round((modelAccEng - modelAccRaw) * 100)}% accuracy gain from feature engineering alone —
              no algorithm change needed!
            </div>
          )}

          {/* Techniques */}
          <div className="space-y-2">
            {[
              { name: '📐 Scaling / Normalisation', desc: 'StandardScaler, MinMaxScaler — puts all features on same scale so no single feature dominates' },
              { name: '🪣 Binning', desc: 'age → "young/mid/old" buckets. Models often do better with categories than continuous values' },
              { name: '✖️ Interaction features', desc: 'size × bedrooms = "space per bedroom" — captures relationships models miss' },
              { name: '📊 Log transforms', desc: 'log(price) for skewed distributions. Reduces outlier impact dramatically' },
              { name: '🏷️ Encoding', desc: 'city → one-hot encoded. Models need numbers, not strings' },
            ].map(t => (
              <div key={t.name} className="flex gap-2 p-2 bg-gray-50 rounded-lg">
                <span className="text-xs font-bold text-purple-700 flex-shrink-0 pt-0.5">{t.name}</span>
                <span className="text-xs text-gray-500 leading-relaxed">{t.desc}</span>
              </div>
            ))}
          </div>

          <ExpandableMetrics label="StandardScaler, One-Hot Encoding, Log Transform — the full how-to">
            <div className="grid grid-cols-1 gap-3">
              <MetricExplainer
                title="StandardScaler — standardise features"
                badge="StandardScaler (Z-score)"
                badgeColor="purple"
                formula={"X_scaled = (X − μ) / σ\n\nResult: mean=0, std=1 for every feature\n(Z-score normalisation)"}
                plain="The most common scaling method. Subtracts the mean, divides by std dev. Every feature ends up centred around 0 with unit variance. REQUIRED for: KNN, SVM, PCA, neural nets, logistic regression. Trees (RF, decision tree) don't need scaling."
                example="age=[20,30,40,50,60] → mean=40, std=14.1. Scaled: [-1.41, -0.71, 0, 0.71, 1.41]. salary=[30K, 50K, 70K] → similarly scaled. Now both features contribute EQUALLY to the model."
                goodBad={[
                  { type: 'good',    label: '✅ Default choice for most ML' },
                  { type: 'bad',     label: '❌ Not robust to outliers' },
                  { type: 'neutral', label: '💡 RobustScaler for outlier-heavy data' },
                ]}
              />
              <MetricExplainer
                title="MinMaxScaler — rescale to 0-1 range"
                badge="MinMaxScaler"
                badgeColor="teal"
                formula={"X_scaled = (X − X_min) / (X_max − X_min)\n\nResult: all values in [0, 1]"}
                plain="Rescales features to a fixed range (usually 0-1). Good for neural nets where activations expect 0-1. Preserves the SHAPE of the distribution (StandardScaler doesn't). But very sensitive to outliers — one extreme value compresses everything else."
                example="prices=[100, 200, 300, 400, 500] → scaled=[0, 0.25, 0.5, 0.75, 1]. With outlier=[100, 200, 300, 400, 10000] → scaled=[0, 0.01, 0.02, 0.03, 1]. Most data squeezed to bottom! Outliers ruin MinMaxScaler."
                goodBad={[
                  { type: 'good',    label: '✅ Good for neural nets (bounded activations)' },
                  { type: 'bad',     label: '❌ Very sensitive to outliers' },
                ]}
              />
              <MetricExplainer
                title="One-Hot Encoding — convert categorical to numeric"
                badge="One-Hot Encoding"
                badgeColor="amber"
                formula={"For category with N unique values → create N binary columns\n\ncolour = Red → [1, 0, 0]\ncolour = Green → [0, 1, 0]\ncolour = Blue → [0, 0, 1]"}
                plain="Machine learning models need NUMBERS. Categorical features (colour, city, gender) must be converted. One-hot creates a new binary column for each category. 'Red' becomes [1,0,0] in three columns (Red, Green, Blue). Avoid label encoding (Red=1, Green=2, Blue=3) — it implies false ordering!"
                example="3 cities: NYC, LA, Chicago. One-hot: NYC → [1,0,0], LA → [0,1,0], Chicago → [0,0,1]. Model treats all cities equally. Danger: 1000 cities → 1000 new columns (dimensionality explosion!). Use target encoding for high-cardinality."
                goodBad={[
                  { type: 'good',    label: '✅ Default for categorical features' },
                  { type: 'bad',     label: '❌ Explodes dimensions for high-cardinality' },
                  { type: 'neutral', label: '💡 Target encoding for 100+ categories' },
                ]}
              />
              <MetricExplainer
                title="Log Transform — fix skewed distributions"
                badge="Log Transform"
                badgeColor="red"
                formula={"X_transformed = log(X + 1)\n\n(the +1 avoids log(0) = undefined)\n\nUse log1p() function for safety"}
                plain="Many real-world features are RIGHT-SKEWED — lots of small values, few huge ones (income, house prices, word counts). Most models assume normal-ish distributions. Log transform compresses large values and spreads small ones, approximating a normal distribution. Almost always helps for income, prices, counts."
                example="Incomes: [30K, 50K, 60K, 80K, 500K] → heavily skewed. log1p → [10.3, 10.8, 11.0, 11.3, 13.1] → much more normal-looking. Model predictions for typical incomes improve dramatically."
                goodBad={[
                  { type: 'good',    label: '✅ Essential for income/price data' },
                  { type: 'good',    label: '✅ Reduces outlier influence' },
                  { type: 'bad',     label: '❌ Doesn\'t work with negative values' },
                  { type: 'neutral', label: '💡 Box-Cox transform is fancier alternative' },
                ]}
              />
            </div>
          </ExpandableMetrics>
        </div>

        <div>
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
            Feature Importance — {showEngineered ? 'After Engineering' : 'Raw Only'}
          </p>
          <div style={{ height: features.length * 38 + 40 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[...features].sort((a, b) => b.importance - a.importance)}
                layout="vertical" margin={{ top: 5, right: 20, bottom: 5, left: 80 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(108,71,255,.07)" />
                <XAxis type="number" domain={[0, 0.6]} tick={{ fontSize: 9 }} tickFormatter={v => `${Math.round(v * 100)}%`} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 10 }} width={80} />
                <Tooltip formatter={(v) => `${(v * 100).toFixed(1)}%`} />
                <Bar dataKey="importance" name="Importance" radius={[0, 4, 4, 0]}>
                  {([...features].sort((a, b) => b.importance - a.importance)).map((f, i) => (
                    <Cell key={i} fill={
                      f.type === 'engineered' ? 'rgba(0,198,174,.8)' : 'rgba(108,71,255,.6)'
                    } />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex gap-4 text-xs mt-2">
            <span className="flex items-center gap-1"><span className="w-3 h-2 rounded inline-block bg-purple-500/60" /> Raw feature</span>
            {showEngineered && <span className="flex items-center gap-1"><span className="w-3 h-2 rounded inline-block bg-teal-500/80" /> Engineered</span>}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════
   K-FOLD CROSS-VALIDATION
═══════════════════════════════════════════════ */
export function CrossValidation() {
  const [k, setK] = useState(5)
  const [activeFold, setActiveFold] = useState(0)

  // Simulate fold scores
  const foldScores = useMemo(() =>
    Array.from({ length: k }, (_, i) =>
      +(0.78 + Math.random() * 0.14).toFixed(3)
    ),
    [k]
  )

  const meanScore = (foldScores.reduce((a, v) => a + v, 0) / k).toFixed(3)
  const stdScore  = Math.sqrt(foldScores.reduce((a, v) => a + (v - meanScore) ** 2, 0) / k).toFixed(3)

  const FOLD_COLORS = ['#6c47ff', '#00c6ae', '#f0a500', '#ef4444', '#22c55e', '#3b82f6', '#ec4899', '#8b5cf6', '#14b8a6', '#f59e0b']

  return (
    <div>
      <ELI5Toggle>
        You have 100 homework problems and want to test how well you've learned.
        K-Fold = do this K times: hide 20 problems, study the other 80, test on the hidden 20.
        Average all K test scores. You get a fair estimate without wasting any data! 📚
      </ELI5Toggle>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
        <div>
          <Slider label={`K (number of folds)`} min={2} max={10} value={k} onChange={v => { setK(v); setActiveFold(0) }} />

          {/* Animated fold diagram */}
          <div className="mt-4 mb-4">
            <p className="text-xs font-bold text-gray-500 mb-3">Click a fold to highlight it as the validation set:</p>
            <div className="flex flex-col gap-2">
              {Array.from({ length: k }, (_, foldIdx) => (
                <div key={foldIdx} className="flex gap-1 items-center cursor-pointer"
                  onClick={() => setActiveFold(foldIdx)}>
                  <span className="text-xs text-gray-400 w-12 font-semibold">Fold {foldIdx + 1}</span>
                  <div className="flex gap-0.5 flex-1">
                    {Array.from({ length: k }, (_, blockIdx) => (
                      <div key={blockIdx} className="h-7 rounded flex-1 flex items-center justify-center text-xs font-bold transition-all"
                        style={{
                          background: blockIdx === foldIdx
                            ? (activeFold === foldIdx ? '#ef4444' : '#fca5a5')
                            : (activeFold === foldIdx ? 'rgba(108,71,255,.7)' : 'rgba(108,71,255,.18)'),
                          color: blockIdx === foldIdx
                            ? '#fff'
                            : (activeFold === foldIdx ? '#fff' : '#6c47ff'),
                          transform: activeFold === foldIdx && blockIdx !== foldIdx ? 'none' : '',
                        }}>
                        {blockIdx === foldIdx ? 'VAL' : 'TR'}
                      </div>
                    ))}
                  </div>
                  <span className="text-xs font-bold ml-2" style={{ color: FOLD_COLORS[foldIdx] }}>
                    {(foldScores[foldIdx] * 100).toFixed(1)}%
                  </span>
                </div>
              ))}
            </div>
            <div className="flex gap-2 mt-2 text-xs">
              <span className="flex items-center gap-1"><span className="w-6 h-3 rounded bg-red-400 inline-block" /> Validation</span>
              <span className="flex items-center gap-1"><span className="w-6 h-3 rounded bg-purple-300 inline-block" /> Training</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <MetricCard value={`${(meanScore * 100).toFixed(1)}%`} label={`Mean CV Score (${k}-fold)`} color="purple" />
            <MetricCard value={`±${(stdScore * 100).toFixed(1)}%`} label="Standard Deviation" color="teal" />
          </div>

          <Annotation>
            Report CV results as: <strong>{(meanScore * 100).toFixed(1)}% ± {(stdScore * 100).toFixed(1)}%</strong>.
            A tight std dev means your model is consistent. A large std dev = model is sensitive to which data it trains on.
          </Annotation>
        </div>

        <div>
          <p className="text-xs font-bold text-gray-500 mb-2">Score per fold</p>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={foldScores.map((s, i) => ({ fold: `Fold ${i + 1}`, score: +(s * 100).toFixed(1) }))}
                margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(108,71,255,.07)" />
                <XAxis dataKey="fold" tick={{ fontSize: 9 }} />
                <YAxis domain={[70, 100]} tick={{ fontSize: 9 }} tickFormatter={v => `${v}%`} />
                <Tooltip formatter={v => `${v}%`} />
                <Bar dataKey="score" name="Accuracy" radius={[4, 4, 0, 0]}>
                  {foldScores.map((_, i) => (
                    <Cell key={i} fill={i === activeFold ? '#ef4444' : FOLD_COLORS[i % FOLD_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 p-3 bg-gray-50 rounded-xl text-xs text-gray-600 space-y-1.5">
            <div className="font-bold text-gray-700 mb-1">Why K-Fold beats a single train/test split:</div>
            <div>✅ Uses ALL data for both training and validation</div>
            <div>✅ Gives a confidence interval, not just one number</div>
            <div>✅ Detects if model is unstable across different data subsets</div>
            <div>✅ Prevents accidental lucky/unlucky splits</div>
          </div>
        </div>
      </div>

      {/* CV Metric Explanations */}
      <ExpandableMetrics label="K-Fold, Stratified CV, Data Leakage — the complete cross-validation guide">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <MetricExplainer
            title="K-Fold CV — the standard approach"
            badge="K-Fold CV"
            badgeColor="purple"
            formula={"1. Split data into K equal folds\n2. Repeat K times:\n   - Use 1 fold as validation\n   - Train on other K-1 folds\n   - Record score\n3. Final score = mean ± std of K scores"}
            plain="K-Fold gives you K different model evaluations on different data subsets. The MEAN score is your performance estimate. The STANDARD DEVIATION tells you how consistent the model is. Tight std (<1%) = stable. Large std (>5%) = model is sensitive to training data."
            example="5-Fold CV scores: [0.84, 0.87, 0.85, 0.86, 0.83] → mean=0.85, std=0.02. Report as '85% ± 2%'. If scores were [0.70, 0.90, 0.75, 0.95, 0.80] → mean=0.82, std=0.10. Same mean but VERY unstable model."
            goodBad={[
              { type: 'good',    label: '✅ K=5 or K=10 is standard' },
              { type: 'neutral', label: '💡 Larger K = more reliable but slower' },
            ]}
          />
          <MetricExplainer
            title="Stratified K-Fold — preserve class ratios"
            badge="Stratified CV"
            badgeColor="teal"
            formula={"Each fold maintains the ORIGINAL class distribution\n\nRegular 5-fold: might put all rare-class samples in ONE fold by chance\nStratified 5-fold: each fold has same % of rare class"}
            plain="Regular K-Fold randomly splits data — risky for imbalanced classes. If your data is 10% positive, some folds might end up with 0% positive (impossible to evaluate!). Stratified K-Fold guarantees each fold has the SAME class ratio as the whole dataset. Always use this for classification."
            example="1000 samples, 100 positive (10%). 5 folds × 200 samples each. Stratified: each fold has 20 positives. Random: fold 1 might have 35 positives, fold 5 might have 5. Stratified prevents bad luck splits."
            goodBad={[
              { type: 'good',    label: '✅ Default for classification tasks' },
              { type: 'neutral', label: '💡 Use StratifiedKFold in sklearn' },
            ]}
          />
          <MetricExplainer
            title="Data Leakage — the silent model killer"
            badge="Data Leakage"
            badgeColor="red"
            formula={"WRONG: scaler.fit(X) → split → model.fit(X_train)\n\nRIGHT: split → scaler.fit(X_train) → model.fit(X_train)"}
            plain="Data leakage = information from the test set sneaks into training. The model looks great in CV, then fails in production. Most common cause: fitting preprocessing (scaler, imputer) on the WHOLE dataset before splitting. Fix: use sklearn Pipelines — they automatically prevent this."
            example="You fit StandardScaler on ALL 1000 samples → then split 80/20. Train model on 800 scaled samples. Test on 200 scaled samples. But the scaler 'saw' the mean/std of test samples! That's leakage. Fix: fit scaler only on X_train."
            goodBad={[
              { type: 'bad',     label: '❌ Causes overoptimistic CV scores' },
              { type: 'good',    label: '✅ Use sklearn Pipeline to prevent' },
              { type: 'neutral', label: '💡 Time series? Use TimeSeriesSplit (no future data)' },
            ]}
          />
          <MetricExplainer
            title="Train / Validation / Test — the three-way split"
            badge="3-Way Split"
            badgeColor="amber"
            formula={"Train (60-70%):       fit model parameters\nValidation (15-20%):  tune hyperparameters\nTest (15-20%):        FINAL evaluation — touch ONCE"}
            plain="For proper ML: split data into THREE sets. Train = where model learns weights. Validation = where you compare hyperparameters (depth, learning rate). Test = ONLY touch at the very end to get your final honest number. Mixing validation and test inflates your final score — because you're essentially tuning on the test set!"
            example="1000 samples → 700 train + 150 val + 150 test. Train 10 models with different hyperparams on 700. Pick best based on 150 val. Evaluate that ONE best model on 150 test. Report test score. Don't touch test set before final evaluation!"
            goodBad={[
              { type: 'good',    label: '✅ CV can replace validation set (more efficient)' },
              { type: 'bad',     label: '❌ NEVER tune on test set' },
            ]}
          />
        </div>
      </ExpandableMetrics>
    </div>
  )
}
