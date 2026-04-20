// src/components/MLOverview.jsx
// The big picture — Supervised vs Unsupervised, and the three main ML types

import { motion } from 'framer-motion'
import { ELI5Toggle, Annotation, Card, MetricExplainer, ExpandableMetrics } from './UI'

const ML_TYPES = [
  {
    icon: '🎯',
    title: 'Supervised Learning',
    tagline: 'Learn from labelled examples',
    desc: "You have input data AND the correct answers. The model learns the mapping. Like a student with an answer key.",
    examples: ['House price prediction', 'Spam detection', 'Cancer diagnosis', 'Credit risk scoring'],
    algorithms: ['Linear Regression', 'Logistic Regression', 'Decision Trees', 'Random Forest', 'KNN', 'Neural Networks'],
    color: 'purple',
    border: 'border-purple-300',
    bg: 'bg-purple-50',
  },
  {
    icon: '🔍',
    title: 'Unsupervised Learning',
    tagline: 'Find hidden patterns',
    desc: "You have input data but NO labels. The model finds patterns, groups, or structure on its own. Like exploring a new city without a map.",
    examples: ['Customer segmentation', 'Anomaly detection', 'Topic discovery', 'Recommendation systems'],
    algorithms: ['K-Means', 'Hierarchical Clustering', 'DBSCAN', 'PCA', 'Autoencoders'],
    color: 'teal',
    border: 'border-teal-300',
    bg: 'bg-teal-50',
  },
  {
    icon: '🎮',
    title: 'Reinforcement Learning',
    tagline: 'Learn by trial and error',
    desc: "The model (agent) takes actions in an environment, gets rewards or penalties, and learns optimal strategy. Like teaching a dog with treats.",
    examples: ['Game AI (AlphaGo)', 'Self-driving cars', 'Robotics', 'Ad bidding', 'Trading bots'],
    algorithms: ['Q-Learning', 'Deep Q-Networks', 'Policy Gradient', 'Actor-Critic', 'PPO'],
    color: 'amber',
    border: 'border-amber-300',
    bg: 'bg-amber-50',
  },
]

export function MLOverview() {
  return (
    <div>
      <ELI5Toggle>
        Imagine three ways to learn:<br />
        <strong>1. Supervised:</strong> A teacher shows you photos labelled "cat" or "dog". You learn the difference. 🐱🐶<br />
        <strong>2. Unsupervised:</strong> Nobody tells you anything. You notice some photos look fluffy, others scaly — and group them yourself. 🦎🐑<br />
        <strong>3. Reinforcement:</strong> You try things and get candy for good choices, nothing for bad. You figure out what works! 🍬🎮
      </ELI5Toggle>

      <Annotation>
        <strong>Key question to ask yourself:</strong> "Do I have labels (answers) for my data?" YES → Supervised.
        NO → Unsupervised. Learning from actions and rewards? → Reinforcement.
      </Annotation>

      {/* Three-way visual comparison */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
        {ML_TYPES.map((t, i) => (
          <motion.div
            key={t.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.12 }}
            className={`rounded-2xl border-2 ${t.border} ${t.bg} p-5`}
          >
            <div className="text-4xl mb-2">{t.icon}</div>
            <h3 className="text-lg font-extrabold text-gray-800 mb-1">{t.title}</h3>
            <p className={`text-xs font-bold uppercase tracking-widest mb-3 text-${t.color}-600`}>
              {t.tagline}
            </p>
            <p className="text-sm text-gray-600 leading-relaxed mb-4">{t.desc}</p>

            <div className="mb-3">
              <p className="text-xs font-bold text-gray-500 uppercase mb-1">Real-World Uses</p>
              <ul className="space-y-0.5">
                {t.examples.map(ex => (
                  <li key={ex} className="text-xs text-gray-600 flex items-start gap-1">
                    <span className="text-gray-400 mt-0.5">•</span> {ex}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-xs font-bold text-gray-500 uppercase mb-1">Key Algorithms</p>
              <div className="flex flex-wrap gap-1">
                {t.algorithms.map(a => (
                  <span key={a} className="text-[11px] bg-white px-2 py-0.5 rounded-full text-gray-700 border border-gray-200 font-medium">
                    {a}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Decision tree / flowchart for when to use which */}
      <div className="mt-8">
        <p className="text-sm font-bold text-gray-700 mb-4 text-center">🧭 Which type should YOU use?</p>
        <div className="bg-white rounded-2xl border border-purple-100 p-5 max-w-2xl mx-auto">
          <svg viewBox="0 0 640 280" className="w-full" style={{ maxHeight: 320 }}>
            {/* Root question */}
            <rect x="210" y="10"  width="220" height="50" rx="10" fill="#ede9fe" stroke="#6c47ff" strokeWidth="2"/>
            <text x="320" y="33"  textAnchor="middle" fontSize="13" fontWeight="700" fill="#4c1d95">Do I have labelled data?</text>
            <text x="320" y="50"  textAnchor="middle" fontSize="11" fill="#6c47ff">(inputs + correct answers)</text>

            {/* Arrows from root */}
            <line x1="280" y1="60" x2="150" y2="95" stroke="#6c47ff" strokeWidth="1.5" markerEnd="url(#arr)"/>
            <line x1="360" y1="60" x2="490" y2="95" stroke="#6c47ff" strokeWidth="1.5" markerEnd="url(#arr)"/>

            <text x="180" y="82"  fontSize="11" fontWeight="700" fill="#22c55e">YES</text>
            <text x="445" y="82"  fontSize="11" fontWeight="700" fill="#ef4444">NO</text>

            {/* Left branch — Supervised → is target continuous or categorical? */}
            <rect x="20" y="95"  width="230" height="50" rx="10" fill="#f5f3ff" stroke="#6c47ff" strokeWidth="1.5"/>
            <text x="135" y="118" textAnchor="middle" fontSize="12" fontWeight="700" fill="#4c1d95">Predicting a NUMBER?</text>
            <text x="135" y="134" textAnchor="middle" fontSize="10" fill="#6c47ff">(price, temperature, age)</text>

            {/* Arrows to Regression / Classification */}
            <line x1="75"  y1="145" x2="55"  y2="180" stroke="#6c47ff" strokeWidth="1.5" markerEnd="url(#arr)"/>
            <line x1="195" y1="145" x2="215" y2="180" stroke="#6c47ff" strokeWidth="1.5" markerEnd="url(#arr)"/>

            <rect x="5"  y="180" width="110" height="45" rx="8" fill="#dcfce7" stroke="#22c55e" strokeWidth="1.5"/>
            <text x="60" y="200" textAnchor="middle" fontSize="11" fontWeight="700" fill="#15803d">Regression</text>
            <text x="60" y="215" textAnchor="middle" fontSize="9"  fill="#16a34a">Linear / Tree / RF</text>

            <rect x="155" y="180" width="110" height="45" rx="8" fill="#fef9c3" stroke="#eab308" strokeWidth="1.5"/>
            <text x="210" y="200" textAnchor="middle" fontSize="11" fontWeight="700" fill="#854d0e">Classification</text>
            <text x="210" y="215" textAnchor="middle" fontSize="9"  fill="#a16207">Logistic / KNN / NN</text>

            {/* Right branch — Unsupervised → grouping or reducing dimensions? */}
            <rect x="390" y="95"  width="230" height="50" rx="10" fill="#f0fdfa" stroke="#00c6ae" strokeWidth="1.5"/>
            <text x="505" y="118" textAnchor="middle" fontSize="12" fontWeight="700" fill="#134e4a">Want to GROUP data?</text>
            <text x="505" y="134" textAnchor="middle" fontSize="10" fill="#00c6ae">(or reduce dimensions)</text>

            <line x1="445" y1="145" x2="425" y2="180" stroke="#00c6ae" strokeWidth="1.5" markerEnd="url(#arr)"/>
            <line x1="565" y1="145" x2="585" y2="180" stroke="#00c6ae" strokeWidth="1.5" markerEnd="url(#arr)"/>

            <rect x="375" y="180" width="110" height="45" rx="8" fill="#ccfbf1" stroke="#14b8a6" strokeWidth="1.5"/>
            <text x="430" y="200" textAnchor="middle" fontSize="11" fontWeight="700" fill="#134e4a">Clustering</text>
            <text x="430" y="215" textAnchor="middle" fontSize="9"  fill="#0d9488">K-Means / Hierarchical</text>

            <rect x="525" y="180" width="110" height="45" rx="8" fill="#dbeafe" stroke="#3b82f6" strokeWidth="1.5"/>
            <text x="580" y="200" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1e40af">Dim. Reduction</text>
            <text x="580" y="215" textAnchor="middle" fontSize="9"  fill="#2563eb">PCA / t-SNE / UMAP</text>

            {/* Arrow marker */}
            <defs>
              <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M2 1 L8 5 L2 9" fill="none" stroke="currentColor" strokeWidth="1.5"/>
              </marker>
            </defs>
          </svg>
        </div>
      </div>

      {/* Deep dive explanations */}
      <ExpandableMetrics label="Supervised subtypes, Semi-supervised, Self-supervised — the full taxonomy">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">

          <MetricExplainer
            title="Classification — predict a category"
            badge="Supervised: Classification"
            badgeColor="purple"
            formula={"Output: discrete class labels\n{0, 1}, {spam, not_spam}, {dog, cat, bird}\n\nLoss: Cross-Entropy"}
            plain="Classification predicts which BUCKET a sample belongs to. Binary (2 classes) or multi-class (3+). The output is a probability for each class, and the final prediction is the highest-probability class."
            example="Email → [spam, not_spam]. Image → [cat, dog, bird]. Patient → [healthy, sick]. Algorithms: Logistic Regression, KNN, Random Forest Classifier, Neural Networks. Metric: Accuracy, F1, AUC."
            goodBad={[
              { type: 'good',    label: '✅ Output is always a class label' },
              { type: 'neutral', label: '💡 Also called "discrete prediction"' },
            ]}
          />

          <MetricExplainer
            title="Regression — predict a number"
            badge="Supervised: Regression"
            badgeColor="teal"
            formula={"Output: continuous real numbers\nPrice, temperature, age, stock return, sales volume\n\nLoss: MSE, MAE"}
            plain="Regression predicts a CONTINUOUS numerical value. The output can be any real number within a range. Unlike classification, being 'close' matters — predicting $305K when actual is $300K is much better than predicting $150K."
            example="Houses → price. Weather → temperature. Customer → lifetime value. Algorithms: Linear Regression, Random Forest Regressor, XGBoost, Neural Networks. Metric: R², RMSE, MAE."
            goodBad={[
              { type: 'good',    label: '✅ Output is always a continuous number' },
              { type: 'neutral', label: '💡 Also called "continuous prediction"' },
            ]}
          />

          <MetricExplainer
            title="Clustering — group similar things"
            badge="Unsupervised: Clustering"
            badgeColor="teal"
            formula={"Input: unlabelled data X\nOutput: cluster assignments for each sample\n\nGoal: maximise intra-cluster similarity,\nminimise inter-cluster similarity"}
            plain="Clustering finds natural GROUPS in your data without any labels. You don't know how many groups exist or what they mean — the algorithm discovers them. Common uses: customer segmentation, document grouping, anomaly detection."
            example="100,000 shoppers → algorithm discovers 5 personas (budget deal-hunters, luxury buyers, occasional browsers, family bulk-buyers, new customers). You didn't define these — the data revealed them!"
            goodBad={[
              { type: 'good',    label: '✅ Works with zero labels' },
              { type: 'bad',     label: '❌ Hard to evaluate (no "correct" answer)' },
              { type: 'neutral', label: '💡 K-Means, Hierarchical, DBSCAN' },
            ]}
          />

          <MetricExplainer
            title="Dimensionality Reduction — compress information"
            badge="Unsupervised: Dim. Reduction"
            badgeColor="blue"
            formula={"High-dim input: X ∈ ℝⁿ (e.g., 1000 features)\nLow-dim output: X' ∈ ℝᵏ (e.g., 2 dimensions)\n\nPreserve as much variance/structure as possible"}
            plain="Takes high-dimensional data (100s of features) and projects it into fewer dimensions (often 2-3) while preserving the important structure. Useful for visualisation and for feeding simpler models."
            example="10,000 gene expression values per patient → PCA reduces to 2 components → plot all patients on a 2D chart → visible clusters emerge. Or: 784-pixel MNIST digits → t-SNE shows 10 clear digit clusters."
            goodBad={[
              { type: 'good',    label: '✅ Essential for visualising high-D data' },
              { type: 'good',    label: '✅ Fights curse of dimensionality' },
              { type: 'neutral', label: '💡 PCA (linear), t-SNE (non-linear), UMAP' },
            ]}
          />

          <MetricExplainer
            title="Semi-Supervised Learning — best of both"
            badge="Semi-Supervised"
            badgeColor="amber"
            formula="Small labelled set + large unlabelled set\n\nUse unlabelled data to improve supervised model"
            plain="In real life, labels are EXPENSIVE. You might have 1000 labelled examples but 100,000 unlabelled ones. Semi-supervised learning uses BOTH. The model first learns structure from the unlabelled data (like clustering) then uses labels to map clusters to categories. Very powerful for images, text."
            example="Medical imaging: 500 X-rays labelled by radiologists (expensive) + 50,000 unlabelled X-rays. Semi-supervised models match or beat fully-supervised performance using far fewer labels."
            goodBad={[
              { type: 'good',    label: '✅ Solves the "labels are expensive" problem' },
              { type: 'neutral', label: '💡 Pseudo-labelling, consistency regularisation' },
            ]}
          />

          <MetricExplainer
            title="Self-Supervised Learning — the modern paradigm"
            badge="Self-Supervised"
            badgeColor="red"
            formula="Generate labels AUTOMATICALLY from the data itself\n\ne.g., hide a word, predict it (BERT)\nhide part of image, reconstruct it (MAE)"
            plain="The trick behind ChatGPT, GPT-4, and most modern AI. You take unlabelled text or images and CREATE your own supervision signal. Mask out random words and train the model to predict them. After this pretraining on huge amounts of data, fine-tune for your specific task with just a few labelled examples."
            example="GPT: 'The cat sat on the ___' → predict 'mat'. Do this billions of times on the internet. Result: model deeply understands language. Then add 100 labelled examples of your task → state-of-the-art performance."
            goodBad={[
              { type: 'good',    label: '✅ The current gold standard for deep learning' },
              { type: 'good',    label: '✅ Used in BERT, GPT, LLaMA, DINO' },
            ]}
          />

          <MetricExplainer
            title="Reinforcement Learning — learning from actions"
            badge="Reinforcement Learning"
            badgeColor="green"
            formula={"Agent ←→ Environment\nActions → Rewards/Penalties → Policy Updates\n\nGoal: maximise long-term cumulative reward"}
            plain="RL is completely different from supervised/unsupervised. An AGENT (your model) takes ACTIONS in an ENVIRONMENT (game, simulator, real world) and gets REWARDS. Over many trials, it learns which actions lead to the best long-term rewards. The model explores AND exploits simultaneously."
            example="AlphaGo playing Go: action=place stone, reward=+1 if winning, -1 if losing. Over millions of self-played games, it discovers superhuman strategies. Self-driving cars: action=steer/brake, reward=smooth + safe + on-route."
            goodBad={[
              { type: 'good',    label: '✅ Powers AlphaGo, ChatGPT fine-tuning (RLHF)' },
              { type: 'bad',     label: '❌ Requires simulator or real-world interaction' },
              { type: 'neutral', label: '💡 Q-Learning, PPO, Actor-Critic' },
            ]}
          />

          <MetricExplainer
            title="The Full ML Taxonomy — quick reference"
            badge="ML Taxonomy"
            badgeColor="purple"
            formula={"Supervised          Unsupervised        Reinforcement\n  ├─ Classification   ├─ Clustering       ├─ Value-based\n  └─ Regression       ├─ Dim. Reduction   ├─ Policy-based\n                      └─ Anomaly Det.     └─ Actor-Critic\n\nHybrid: Semi-supervised, Self-supervised"}
            plain="Most ML in industry is SUPERVISED (classification + regression). UNSUPERVISED (clustering + dim. reduction) is used for exploration and feature engineering. REINFORCEMENT dominates robotics, games, recommender systems. The cutting edge is SELF-SUPERVISED (GPT, CLIP) which uses unlabelled data creatively."
            example="Your Netflix recommendations use ALL FOUR: supervised (predict ratings), clustering (group users), RL (optimise watch time), self-supervised (learn movie embeddings from metadata)."
            goodBad={[
              { type: 'neutral', label: '💡 In practice, projects often use multiple paradigms' },
            ]}
          />
        </div>
      </ExpandableMetrics>

      {/* Comparison table */}
      <div className="mt-8">
        <p className="text-sm font-bold text-gray-700 mb-3">Quick Comparison</p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse bg-white rounded-xl overflow-hidden border border-purple-100">
            <thead>
              <tr className="bg-gray-50">
                <th className="p-3 text-left font-bold text-gray-700 text-xs">Aspect</th>
                <th className="p-3 text-left font-bold text-purple-600 text-xs">Supervised</th>
                <th className="p-3 text-left font-bold text-teal-600 text-xs">Unsupervised</th>
                <th className="p-3 text-left font-bold text-amber-600 text-xs">Reinforcement</th>
              </tr>
            </thead>
            <tbody className="text-xs">
              {[
                ['Data needed',        'Labelled inputs',        'Unlabelled inputs',        'Environment + reward signal'],
                ['Goal',              'Predict outputs',         'Find structure',            'Maximise cumulative reward'],
                ['Example task',      'Classify emails',         'Group customers',           'Play chess'],
                ['Evaluation',        'Accuracy, R², RMSE',      'Silhouette, WCSS',          'Average reward'],
                ['Common algorithms', 'Linear, RF, Neural nets', 'K-Means, PCA, DBSCAN',      'Q-Learning, PPO'],
                ['Learning style',    'From answer key',         'From patterns alone',       'From trial & error'],
              ].map(row => (
                <tr key={row[0]} className="border-t border-gray-100">
                  <td className="p-3 font-bold text-gray-700">{row[0]}</td>
                  <td className="p-3 text-gray-600">{row[1]}</td>
                  <td className="p-3 text-gray-600">{row[2]}</td>
                  <td className="p-3 text-gray-600">{row[3]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
