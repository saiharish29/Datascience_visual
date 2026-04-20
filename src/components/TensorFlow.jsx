// src/components/TensorFlow.jsx
// Neural network with full explanations of every concept

import { useState, useMemo } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { motion } from 'framer-motion'
import {
  Slider, ELI5Toggle, Annotation, BigNumber,
  MetricCard, MetricExplainer, ExpandableMetrics, Card
} from './UI'

function NNDiagram({ hiddenLayers, neuronsPerLayer }) {
  const inputNodes  = 3
  const outputNodes = 2
  const maxShow     = 6

  const allLayers = [
    { nodes: inputNodes,  label: 'Input',  color: '#3b82f6' },
    ...Array.from({ length: hiddenLayers }, (_, i) => ({
      nodes: neuronsPerLayer, label: `H${i + 1}`, color: '#6c47ff',
    })),
    { nodes: outputNodes, label: 'Output', color: '#22c55e' },
  ]

  const W = 380, H = 220
  const lx = (i) => 40 + (i / (allLayers.length - 1)) * (W - 80)
  const ny = (j, total) => {
    const shown = Math.min(total, maxShow)
    return H / 2 - (shown - 1) * 22 + j * 44
  }

  return (
    <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ fontFamily: 'sans-serif' }}>
      {allLayers.slice(0, -1).map((layer, li) => {
        const nextLayer = allLayers[li + 1]
        const thisShown = Math.min(layer.nodes, maxShow)
        const nextShown = Math.min(nextLayer.nodes, maxShow)
        return Array.from({ length: thisShown }, (_, ni) =>
          Array.from({ length: nextShown }, (_, nj) => (
            <line key={`${li}-${ni}-${nj}`}
              x1={lx(li)} y1={ny(ni, layer.nodes)}
              x2={lx(li + 1)} y2={ny(nj, nextLayer.nodes)}
              stroke="rgba(108,71,255,.12)" strokeWidth={0.8} />
          ))
        )
      })}
      {allLayers.map((layer, li) => {
        const shown = Math.min(layer.nodes, maxShow)
        return (
          <g key={li}>
            {Array.from({ length: shown }, (_, ni) => (
              <motion.circle key={ni}
                cx={lx(li)} cy={ny(ni, layer.nodes)} r={14}
                fill={`${layer.color}20`} stroke={layer.color} strokeWidth={2}
                whileHover={{ scale: 1.4, fill: `${layer.color}40` }}
                style={{ cursor: 'pointer' }} />
            ))}
            {layer.nodes > maxShow && (
              <text x={lx(li)} y={ny(maxShow, layer.nodes) + 14} textAnchor="middle" fontSize={11} fill="#888">
                +{layer.nodes - maxShow}
              </text>
            )}
            <text x={lx(li)} y={H - 8} textAnchor="middle" fontSize={10} fill="#9ca3af">
              {layer.label}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

export function TensorFlowModule() {
  const [layers,  setLayers]  = useState(2)
  const [neurons, setNeurons] = useState(4)
  const [lrIdx,   setLrIdx]   = useState(10)
  const [epochs,  setEpochs]  = useState(50)

  const lr = ((lrIdx / 100) * 0.099 + 0.001).toFixed(3)

  const { params, acc, loss, lossData } = useMemo(() => {
    const p = 3 * neurons + (layers - 1) * neurons * neurons + neurons * 2
    const finalLoss = Math.max(0.05, 0.8 * Math.exp(-epochs * 0.025) * (1 + 0.2 / layers))
    const accuracy  = Math.min(99, Math.round(50 + 40 * (1 - finalLoss) + layers * 3 + Math.min(neurons, 8) * 1.5))
    const data = Array.from({ length: epochs }, (_, i) => ({
      epoch: i + 1,
      loss:  +(0.8 * Math.exp(-i * (0.06 + lrIdx * 0.0008)) + 0.05 + (Math.random() - 0.5) * 0.015).toFixed(4),
    }))
    return { params: p, acc: accuracy, loss: finalLoss.toFixed(2), lossData: data }
  }, [layers, neurons, lrIdx, epochs])

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <ELI5Toggle>
            Your brain has 86 billion neurons firing signals. A neural network has a few hundred
            <strong> fake neurons in layers</strong>: Input → Hidden layers extract features → Output gives the answer.
            Each neuron is just a weighted sum + activation function. Simple parts, complex behaviour! 🧠⚡
          </ELI5Toggle>

          <div className="mt-4">
            <Slider label="Hidden Layers"         min={1}  max={5}   value={layers}  onChange={setLayers}  />
            <Slider label="Neurons per Layer"     min={2}  max={8}   value={neurons} onChange={setNeurons} />
            <Slider label="Learning Rate index"   min={1}  max={100} value={lrIdx}   onChange={setLrIdx}   />
            <Slider label="Epochs (train rounds)" min={10} max={200} value={epochs}  onChange={setEpochs}  />
          </div>

          <div className="bg-white rounded-xl border border-purple-100 p-4 mt-3">
            <div className="flex gap-5 flex-wrap">
              <BigNumber value={`${acc}%`} label="Accuracy" />
              <BigNumber value={loss}      label="Loss"     color="text-teal-500"  />
              <BigNumber value={params.toLocaleString()} label="Parameters" color="text-yellow-600" />
            </div>
            <p className="text-xs text-gray-400 mt-2">Learning rate: {lr} · Layers: {layers} · Neurons/layer: {neurons}</p>
          </div>

          <Annotation>
            Every neural network has 3 main things: <strong>weights</strong> (connections between neurons),
            <strong> biases</strong> (neuron's default activity), and an <strong>activation function</strong>
            (like ReLU) that introduces non-linearity. Everything else is just optimising these!
          </Annotation>

          <ExpandableMetrics label="Understand Epochs, Learning Rate, Loss, Parameters, Activation Functions, Backprop">
            <div className="grid grid-cols-1 gap-3">

              <MetricExplainer
                title="Epoch — one full pass through the training data"
                badge="Epochs"
                badgeColor="purple"
                value={epochs}
                formula={"1 epoch = model saw every training sample once\n\nTotal updates = (samples / batch_size) × epochs"}
                plain="An epoch is one complete run through your training data. A neural net usually needs MANY epochs to converge — 50, 100, sometimes 1000s. Too few: model didn't learn enough (underfit). Too many: model memorised training noise (overfit). Use validation loss to decide when to stop."
                example="10,000 samples, batch_size=32 → 313 mini-batches per epoch. After 50 epochs → model has done 15,650 weight updates. Watch validation loss: when it starts going UP while training loss goes DOWN — STOP! That's overfitting kicking in."
                goodBad={[
                  { type: 'good',    label: '✅ 20-100 epochs is typical' },
                  { type: 'good',    label: '✅ Use early stopping callback' },
                  { type: 'bad',     label: '❌ 500+ epochs usually means overfit' },
                ]}
              />

              <MetricExplainer
                title="Learning Rate — how big each step is"
                badge="Learning Rate"
                badgeColor="amber"
                value={lr}
                formula={"new_weight = old_weight − (learning_rate × gradient)\n\nThe gradient tells WHICH direction to go.\nLearning rate tells HOW FAR to go."}
                plain="THE most important hyperparameter. Too small (0.0001): learning is painfully slow, may never converge. Too large (1.0): weights oscillate wildly, loss actually INCREASES. Just right (0.001-0.01): smooth, steady descent to minimum. Always log-scale when tuning (try 0.1, 0.01, 0.001, 0.0001)."
                example={`Current LR = ${lr}. Too low (0.001): takes 500 epochs to converge. Just right (0.01): converges in 50 epochs. Too high (0.5): loss oscillates then explodes → NaN.`}
                goodBad={[
                  { type: 'good',    label: '✅ Adam optimiser auto-tunes LR per-parameter' },
                  { type: 'good',    label: '✅ Use LR schedules (reduce over time)' },
                  { type: 'bad',     label: '❌ Training NaN/infinity = LR too high' },
                ]}
              />

              <MetricExplainer
                title="Loss — the 'wrongness' of predictions"
                badge="Loss Function"
                badgeColor="red"
                value={loss}
                formula={"Binary Cross-Entropy (BCE):\nLoss = −Σ [y·log(p) + (1−y)·log(1−p)]\n\nMean Squared Error (MSE):\nLoss = Σ(y − ŷ)²"}
                plain="Loss is what the network MINIMISES during training. For classification: Cross-Entropy. For regression: MSE. Loss ≠ accuracy! Loss is continuous (helps gradient descent); accuracy is discrete (0 or 1 per sample). Low loss doesn't always mean high accuracy — watch both!"
                example={`Current loss = ${loss}. Starting loss might be 0.8 (model is guessing randomly). After 50 epochs → 0.1 (predictions usually right and confident). If loss plateaus at 0.5 → model stuck (increase LR or add layers).`}
                goodBad={[
                  { type: 'good',    label: '✅ Smooth decreasing loss curve = healthy' },
                  { type: 'bad',     label: '❌ Loss jumping around = LR too high' },
                  { type: 'bad',     label: '❌ Loss flat → dead neurons or no signal' },
                ]}
              />

              <MetricExplainer
                title="Parameters — the numbers the model learns"
                badge="Parameters"
                badgeColor="blue"
                value={params.toLocaleString()}
                formula={"params = sum over all layers of:\n  (input_size × output_size) weights\n+ output_size biases\n\nOur network: " + params + " total"}
                plain="Parameters are the WEIGHTS and BIASES — the numbers the network learns during training. More params = more expressive capacity, but needs more data and more training. GPT-3 has 175 BILLION parameters. Your simple network has ~100. Rule of thumb: need at least 10× more data samples than parameters."
                example={`Our network: Input(3) → Hidden(${neurons}) → Output(2). Weights: 3×${neurons} + ${neurons}×2 = ${3*neurons + neurons*2}. Biases: ${neurons} + 2. Total if 1 hidden layer: ${3*neurons + neurons + neurons*2 + 2}. With ${layers} layers: ${params}.`}
                goodBad={[
                  { type: 'good',    label: '✅ Check params vs dataset size' },
                  { type: 'bad',     label: '❌ 10M params + 1K samples = massive overfit' },
                  { type: 'neutral', label: '💡 Use model.count_params() in Keras' },
                ]}
              />

              <MetricExplainer
                title="Activation Functions — where non-linearity comes from"
                badge="Activation (ReLU, Sigmoid, Tanh)"
                badgeColor="teal"
                formula={"ReLU:    f(z) = max(0, z)           ← most common\nSigmoid: f(z) = 1 / (1 + e⁻ᶻ)    ← output layer for binary\nTanh:    f(z) = (eᶻ − e⁻ᶻ)/(eᶻ + e⁻ᶻ)\nSoftmax: for multi-class output"}
                plain="Without activation functions, a 100-layer neural net is equivalent to a 1-layer linear model! Activations introduce NON-LINEARITY, letting the network learn curves, patterns, and complex relationships. ReLU (return input if positive, else 0) is the default choice today — simple, fast, works great."
                example="Neuron input z=2.5. ReLU output = 2.5 (positive, pass through). Neuron input z=-1.2. ReLU output = 0 (negative, zero it out). This simple 'kill negatives' behaviour is why deep networks can learn almost anything."
                goodBad={[
                  { type: 'good',    label: '✅ ReLU for hidden layers (default)' },
                  { type: 'good',    label: '✅ Sigmoid for binary output' },
                  { type: 'good',    label: '✅ Softmax for multi-class output' },
                  { type: 'bad',     label: '❌ Dead ReLU problem — use LeakyReLU if suspected' },
                ]}
              />

              <MetricExplainer
                title="Backpropagation — how networks learn"
                badge="Backprop + Gradient Descent"
                badgeColor="green"
                formula={"1. Forward pass: compute prediction\n2. Compute loss: how wrong was it?\n3. Backward pass: use chain rule to find gradient of loss w.r.t. every weight\n4. Update weights: w = w − lr × ∂Loss/∂w\n5. Repeat!"}
                plain="The magic of deep learning in 5 steps. (1) Push input forward through all layers to get prediction. (2) Compare to true label → loss. (3) Work BACKWARDS through the network using calculus chain rule to find which weights caused the error. (4) Nudge each weight slightly in the direction that REDUCES loss. (5) Repeat millions of times. That's it! That's all neural net training is."
                example="Predict cat photo → model says 'dog' (confidence 0.8) → loss high. Backprop finds: the 'dog-cat' boundary weight in layer 3 is miscalibrated. Adjust that weight down by 0.003. Now 'dog' confidence drops to 0.75. After 10,000 such updates, the model becomes correct."
                goodBad={[
                  { type: 'good',    label: '✅ Fully automatic via autograd (TensorFlow/PyTorch)' },
                  { type: 'neutral', label: '💡 Vanishing gradients: why deep nets were hard before ReLU' },
                  { type: 'neutral', label: '💡 Exploding gradients: fixed by gradient clipping' },
                ]}
              />
            </div>
          </ExpandableMetrics>
        </div>

        <div>
          <p className="text-xs font-semibold text-gray-400 mb-2 text-center">Network Architecture</p>
          <div className="bg-gray-50 rounded-xl p-2 mb-4">
            <NNDiagram hiddenLayers={layers} neuronsPerLayer={neurons} />
          </div>
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={lossData} margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(108,71,255,.07)" />
                <XAxis dataKey="epoch" hide />
                <YAxis tick={{ fontSize: 10 }} label={{ value: 'Loss', angle: -90, position: 'insideLeft', fontSize: 11 }} />
                <Tooltip formatter={(v) => [v, 'Loss']} />
                <Line dataKey="loss" stroke="#6c47ff" strokeWidth={2} dot={false} type="monotone" />
              </LineChart>
            </ResponsiveContainer>
            <p className="text-xs text-center text-gray-400 mt-1">Training loss over {epochs} epochs — watch it decrease!</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
        {[
          { icon: '🔢', label: 'General Tasks',   title: 'Dense (Fully Connected)',  desc: 'Every neuron connects to every neuron in the next layer. The backbone of most networks. Use for tabular data, final classification layers.' },
          { icon: '🖼️', label: 'For Images',      title: 'Convolutional (CNN)',       desc: 'Slides small filters over images to detect edges → shapes → objects. Used in image recognition, medical imaging, computer vision.' },
          { icon: '📝', label: 'For Sequences',   title: 'Recurrent (LSTM / GRU)',    desc: 'Has memory — remembers previous inputs. Used for text, speech, time series. Mostly replaced by Transformers today!' },
        ].map(c => (
          <Card key={c.title}>
            <p className="text-xs font-bold text-purple-500 uppercase tracking-wider mb-1">{c.icon} {c.label}</p>
            <h4 className="font-bold mb-2">{c.title}</h4>
            <p className="text-sm text-gray-500 leading-relaxed">{c.desc}</p>
          </Card>
        ))}
      </div>
    </div>
  )
}
