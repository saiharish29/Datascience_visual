// src/App.jsx
// Root component — assembles all learning modules

import { useState } from 'react'
import { motion } from 'framer-motion'

import { Nav }               from './components/Nav'
import { Hero }              from './components/Hero'
import { LinearRegression }  from './components/LinearRegression'
import { DecisionTree, RandomForest } from './components/TreeModels'
import { LogisticRegression } from './components/LogisticRegression'
import { KNN }               from './components/KNN'
import { BiasVariance, Overfitting, SMOTE } from './components/Concepts'
import { TensorFlowModule }  from './components/TensorFlow'
import { EDA }               from './components/EDA'
import { EvalMetrics }       from './components/EvalMetrics'
import { GradientDescent, KMeansClustering, Regularisation } from './components/AdvancedConcepts'
import { FeatureEngineering, CrossValidation } from './components/FeatureEng'
import { MLOverview } from './components/MLOverview'
import { KMeansElbow, HierarchicalClustering, DBSCANClustering } from './components/Clustering'

import {
  Section, SectionHeader, Card, Tabs,
  StepRow, Annotation
} from './components/UI'

/* ── Regression section — tabbed ────────────────────── */
const regressionTabs = [
  { id: 'linear', label: '📈 Linear' },
  { id: 'dtree',  label: '🌳 Decision Tree' },
  { id: 'forest', label: '🌲 Random Forest' },
]

function RegressionSection() {
  const [tab, setTab] = useState('linear')
  return (
    <Section id="s-regression">
      <SectionHeader
        title="📈 Regression Models"
        subtitle="Predict a number from other numbers — like guessing house prices, game scores, or stock returns."
      />
      <Tabs tabs={regressionTabs} active={tab} onChange={setTab} />
      {tab === 'linear' && <LinearRegression />}
      {tab === 'dtree'  && <DecisionTree />}
      {tab === 'forest' && <RandomForest />}
    </Section>
  )
}

/* ── Scikit-Learn section ────────────────────────────── */
const skModules = {
  preprocess: `from sklearn.preprocessing import StandardScaler\n\n# Normalise features to mean=0, std=1\nscaler = StandardScaler()\nX_scaled = scaler.fit_transform(X_train)\n\n# Also available: MinMaxScaler, LabelEncoder, OneHotEncoder`,
  split:      `from sklearn.model_selection import train_test_split\n\nX_train, X_test, y_train, y_test = train_test_split(\n  X, y,\n  test_size=0.2,       # 20% reserved for testing\n  random_state=42,     # reproducible shuffle\n  stratify=y           # preserve class balance\n)`,
  model:      `from sklearn.ensemble import RandomForestClassifier\n\n# All sklearn models share the SAME API!\nmodel = RandomForestClassifier(n_estimators=100, max_depth=5)\nmodel.fit(X_train, y_train)   # ← model learns here`,
  eval:       `from sklearn.metrics import accuracy_score, classification_report\n\ny_pred = model.predict(X_test)\nprint(f"Accuracy: {accuracy_score(y_test, y_pred):.2%}")\nprint(classification_report(y_test, y_pred))`,
  cross:      `from sklearn.model_selection import cross_val_score\n\n# 5-fold CV — no data leakage!\nscores = cross_val_score(model, X, y, cv=5, scoring='accuracy')\nprint(f"CV Accuracy: {scores.mean():.2f} ± {scores.std():.2f}")`,
  pipeline:   `from sklearn.pipeline import Pipeline\n\n# Chain preprocessing + model in one object\npipe = Pipeline([\n  ('scaler', StandardScaler()),\n  ('model',  RandomForestClassifier(n_estimators=100))\n])\npipe.fit(X_train, y_train)   # applies both steps cleanly`,
}

function SklearnSection() {
  const [selected, setSelected] = useState(null)

  return (
    <Section id="s-sklearn">
      <SectionHeader
        title="🔧 Scikit-Learn"
        subtitle="Python's Swiss Army Knife for ML. One consistent API for hundreds of algorithms."
      />

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
        {Object.entries({
          preprocess: '📊 Preprocessing',
          split:      '✂️ Train/Test Split',
          model:      '🤖 Fit Model',
          eval:       '📏 Evaluate',
          cross:      '🔄 Cross-Validation',
          pipeline:   '⚙️ Pipeline',
        }).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setSelected(selected === key ? null : key)}
            className={`px-4 py-3 rounded-xl border text-sm font-bold text-left transition-all ${
              selected === key
                ? 'bg-purple-600 text-white border-purple-600'
                : 'bg-white border-purple-100 text-gray-600 hover:border-purple-400 hover:text-purple-600'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {selected && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gray-900 rounded-2xl p-5 mb-6 overflow-x-auto"
        >
          <pre className="text-sm leading-relaxed" style={{ color: '#a8b4ff', fontFamily: "'Fira Code', 'Courier New', monospace" }}>
            {skModules[selected]}
          </pre>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { step: 1, title: '📊 Load & Split',  desc: 'Split data into Training (80%) and Testing (20%). Never test on data you trained on — that\'s cheating!' },
          { step: 2, title: '🤖 Fit Model',     desc: 'Call model.fit(X_train, y_train). The model learns patterns from training data — all the maths happens here!' },
          { step: 3, title: '📏 Evaluate',      desc: 'Use model.score(), R², RMSE, or accuracy_score. Pick the right metric for your problem type.' },
        ].map(c => (
          <Card key={c.step}>
            <p className="text-xs font-bold text-purple-500 uppercase tracking-widest mb-1">Step {c.step}</p>
            <h4 className="font-bold mb-2">{c.title}</h4>
            <p className="text-sm text-gray-500 leading-relaxed">{c.desc}</p>
          </Card>
        ))}
      </div>
    </Section>
  )
}

/* ── Concepts section — tabbed ───────────────────────── */
const conceptTabs = [
  { id: 'bv',      label: '⚖️ Bias vs Variance' },
  { id: 'overfit', label: '📈 Overfitting'       },
  { id: 'smote',   label: '🔁 SMOTE'             },
]

function ConceptsSection() {
  const [tab, setTab] = useState('bv')
  return (
    <Section id="s-concepts">
      <SectionHeader
        title="⚖️ Key Concepts"
        subtitle="The ideas that separate great ML models from bad ones. Master these and you'll avoid the most common pitfalls."
      />
      <Tabs tabs={conceptTabs} active={tab} onChange={setTab} />
      {tab === 'bv'      && <BiasVariance />}
      {tab === 'overfit' && <Overfitting />}
      {tab === 'smote'   && <SMOTE />}
    </Section>
  )
}

/* ── Advanced Concepts section ───────────────────────── */
const advancedTabs = [
  { id: 'gd',      label: '🌡️ Gradient Descent' },
  { id: 'kmeans',  label: '📦 K-Means Clustering' },
  { id: 'reg',     label: '🎚️ Regularisation (L1/L2)' },
]

function AdvancedSection() {
  const [tab, setTab] = useState('gd')
  return (
    <Section id="s-advanced">
      <SectionHeader
        title="🔬 Advanced Concepts"
        subtitle="The engine room of ML — how models actually learn, group data, and avoid memorising noise."
      />
      <Tabs tabs={advancedTabs} active={tab} onChange={setTab} />
      {tab === 'gd'     && <GradientDescent />}
      {tab === 'kmeans' && <KMeansClustering />}
      {tab === 'reg'    && <Regularisation />}
    </Section>
  )
}

/* ── Data Prep section ───────────────────────────────── */
const dataPrepTabs = [
  { id: 'feat', label: '📐 Feature Engineering' },
  { id: 'cv',   label: '🔄 Cross-Validation'    },
]

function DataPrepSection() {
  const [tab, setTab] = useState('feat')
  return (
    <Section id="s-dataprep">
      <SectionHeader
        title="🛠️ Data Preparation"
        subtitle="80% of a data scientist's time is here. Get this right and any model works better."
      />
      <Tabs tabs={dataPrepTabs} active={tab} onChange={setTab} />
      {tab === 'feat' && <FeatureEngineering />}
      {tab === 'cv'   && <CrossValidation />}
    </Section>
  )
}

/* ── Clustering section (Unsupervised) ───────────────── */
const clusteringTabs = [
  { id: 'kmeans', label: '🎯 K-Means + Elbow'        },
  { id: 'hier',   label: '🌳 Hierarchical'           },
  { id: 'dbscan', label: '🌀 DBSCAN (density-based)' },
]

function ClusteringSection() {
  const [tab, setTab] = useState('kmeans')
  return (
    <Section id="s-clustering">
      <SectionHeader
        title="🧩 Clustering — Unsupervised Learning"
        subtitle="Group data WITHOUT labels. The algorithm discovers the structure. Essential for customer segmentation, anomaly detection, and exploration."
      />
      <Tabs tabs={clusteringTabs} active={tab} onChange={setTab} />
      {tab === 'kmeans' && <KMeansElbow />}
      {tab === 'hier'   && <HierarchicalClustering />}
      {tab === 'dbscan' && <DBSCANClustering />}
    </Section>
  )
}

/* ── Summary ─────────────────────────────────────────── */
function Summary() {
  return (
    <Section>
      <SectionHeader
        title="🎓 Summary — Your ML Cheat Sheet"
        subtitle="Everything covered in one quick-reference card"
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {[
          { num: 1,  title: 'ML Overview',          desc: 'Supervised (labelled) · Unsupervised (unlabelled) · Reinforcement (reward-based). Know which family your problem belongs to before picking an algorithm.' },
          { num: 2,  title: 'EDA',                  desc: 'Always explore data first — distributions, correlations, outliers. Garbage in = garbage out.' },
          { num: 3,  title: 'Feature Engineering',  desc: '80% of model gains come from better features, not better algorithms. Scale, encode, create interactions.' },
          { num: 4,  title: 'Linear Regression',    desc: 'Draws a straight line through data. Predicts continuous values. Key metrics: R², RMSE.' },
          { num: 5,  title: 'Decision Tree',        desc: 'Asks YES/NO questions to split data. Easy to interpret. Risk: overfitting with deep trees.' },
          { num: 6,  title: 'Random Forest',        desc: 'Many trees vote together. Reduces variance. Add feature importance chart to understand results.' },
          { num: 7,  title: 'Logistic Regression',  desc: 'Predicts probability (0–1) using the sigmoid S-curve. For binary YES/NO classification.' },
          { num: 8,  title: 'KNN',                  desc: 'Classify by nearest neighbours. Simple but slow. K controls decision boundary smoothness.' },
          { num: 9,  title: 'K-Means Clustering',   desc: 'Unsupervised: partition data into K clusters by minimising within-cluster distances. Use elbow method to find K.' },
          { num: 10, title: 'Hierarchical Clustering', desc: 'Unsupervised: build a dendrogram (tree) showing merge history. Cut at any height to get K clusters. No K needed.' },
          { num: 11, title: 'DBSCAN',               desc: 'Unsupervised: density-based clustering. Handles arbitrary shapes + auto-detects outliers. No K needed.' },
          { num: 12, title: 'Evaluation Metrics',   desc: 'Accuracy lies on imbalanced data. Use Precision, Recall, F1, and ROC-AUC instead.' },
          { num: 13, title: 'Bias vs Variance',     desc: 'Bias = underfitting. Variance = overfitting. Find the sweet spot in model complexity.' },
          { num: 14, title: 'SMOTE',                desc: 'Fix class imbalance by synthesising minority samples. Improves recall for rare events.' },
          { num: 15, title: 'Gradient Descent',     desc: 'The optimiser behind almost every model. Learning rate controls step size down the loss surface.' },
          { num: 16, title: 'Regularisation',       desc: 'L1 (Lasso) zeros out weak features. L2 (Ridge) shrinks all weights. Both fight overfitting.' },
          { num: 17, title: 'Cross-Validation',     desc: 'K-Fold CV gives you mean ± std score across K splits. More reliable than a single train/test split.' },
          { num: 18, title: 'TensorFlow',           desc: 'Deep learning framework. Layers of neurons learn hierarchical features from raw data.' },
        ].map(s => (
          <StepRow key={s.num} num={s.num} title={s.title} description={s.desc} />
        ))}
      </div>
    </Section>
  )
}

/* ── Footer ──────────────────────────────────────────── */
function Footer() {
  return (
    <footer className="text-center py-8 text-gray-400 text-xs border-t border-purple-50 mt-12">
      <div className="mb-1">Built with ❤️ for data science learners everywhere · DataSci Visual v2.0</div>
      <div>All interactive calculations are simulated for educational illustration purposes.</div>
    </footer>
  )
}

/* ── ROOT APP ─────────────────────────────────────────── */
export default function App() {
  return (
    <>
      <Nav />
      <main className="pt-14">
        <Hero />

        {/* STEP 0: The big picture */}
        <Section id="s-overview">
          <SectionHeader
            title="🗺️ ML Overview — Supervised vs Unsupervised vs Reinforcement"
            subtitle="Start here. Understand the three big families of ML before diving into any algorithm."
          />
          <MLOverview />
        </Section>

        {/* Step 1: Understand your data */}
        <Section id="s-eda">
          <SectionHeader
            title="🔍 Exploratory Data Analysis (EDA)"
            subtitle="The first thing every data scientist does — before touching any model, understand your data deeply."
          />
          <EDA />
        </Section>

        {/* Step 2: Prepare your data */}
        <DataPrepSection />

        {/* Step 3: Build models */}
        <RegressionSection />
        <SklearnSection />

        <Section id="s-classification">
          <SectionHeader
            title="📊 Logistic Regression & Sigmoid"
            subtitle="When you need to predict YES or NO, not a number. The sigmoid S-curve squashes any score into a probability."
          />
          <LogisticRegression />
        </Section>

        <Section id="s-knn">
          <SectionHeader
            title="🎯 K-Nearest Neighbours (KNN)"
            subtitle="You are who you hang out with! KNN classifies a new point by looking at its K closest neighbours."
          />
          <KNN />
        </Section>

        {/* Unsupervised Learning: Clustering */}
        <ClusteringSection />

        {/* Step 4: Evaluate properly */}
        <Section id="s-metrics">
          <SectionHeader
            title="📏 Evaluation Metrics — ROC, Precision, Recall, F1"
            subtitle="Accuracy is misleading for imbalanced data. Move the threshold slider and see exactly why."
          />
          <EvalMetrics />
        </Section>

        {/* Step 5: Understand the theory */}
        <ConceptsSection />
        <AdvancedSection />

        {/* Step 6: Go deeper */}
        <Section id="s-tensorflow">
          <SectionHeader
            title="🧠 TensorFlow & Deep Learning"
            subtitle="Neural networks: stacked layers of neurons that learn to recognise patterns, just like your brain does."
          />
          <TensorFlowModule />
        </Section>

        <Summary />
        <Footer />
      </main>
    </>
  )
}
