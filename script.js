 const redNums = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
        let history = [], round = 0, asset = 1000, profit = 0, loss = 0, wins = 0, losses = 0, currentBet = 30, suggested = '--';
        let fibonacciSequence = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233];
        let fibonacciIndex = 0;

        // Prediction variables
        let predictedDozen = '--', predictedColumn = '--', predictedParity = '--', predictedRange = '--';
        let dozenConfidence = 0, columnConfidence = 0, parityConfidence = 0, rangeConfidence = 0;
        let predictedNumbers = [];

        // Advanced AI variables
        let aiEnabled = true;
        let ensembleWeight = 0.4, neuralWeight = 0.35, markovWeight = 0.25;
        let aiAccuracy = 0, aiConfidence = 0, learningProgress = 0;
        let predictionHistory = []; // Track AI predictions for learning
        let neuralNetwork = null;
        let markovChains = {};
        let ensemblePredictions = {};
        let samPatternActive = false;

        // Initialize AI toggle
        document.getElementById('aiToggle').addEventListener('change', function () {
            aiEnabled = this.checked;
            const statusText = document.getElementById('aiStatusText');
            if (aiEnabled) {
                statusText.textContent = 'Active';
                statusText.classList.add('active');
            } else {
                statusText.textContent = 'Disabled';
                statusText.classList.remove('active');
            }
            analyzeTrends(); // Re-analyze with new AI setting
        });

        // Sam Pattern Toggle
        function toggleSamPattern() {
            samPatternActive = !samPatternActive;
            const btn = document.getElementById('samBtn');
            if (samPatternActive) {
                btn.innerHTML = '<i class="fas fa-user-ninja"></i> Sam Pattern: ACTIVE';
                btn.classList.add('active');
                // Disable normal AI if Sam is active to avoid confusion, or Sam just overrides it
                if (aiEnabled) {
                    document.getElementById('aiToggle').click();
                }
            } else {
                btn.innerHTML = '<i class="fas fa-user-ninja"></i> Activate Sam Pattern (Predict Last as Next)';
                btn.classList.remove('active');
            }
            analyzeTrends();
        }

        // Initialize neural network
        function initializeNeuralNetwork() {
            // Simple neural network implementation for roulette prediction
            // In a real implementation, this would be more sophisticated
            neuralNetwork = {
                layers: [
                    { size: 10, weights: Array(10).fill().map(() => Math.random()) },
                    { size: 6, weights: Array(6).fill().map(() => Math.random()) },
                    { size: 1, weights: Array(1).fill().map(() => Math.random()) }
                ],
                predict: function (input) {
                    // Simplified forward propagation
                    let output = input;
                    for (let layer of this.layers) {
                        let newOutput = [];
                        for (let i = 0; i < layer.size; i++) {
                            let sum = 0;
                            for (let j = 0; j < output.length; j++) {
                                sum += output[j] * layer.weights[i];
                            }
                            newOutput.push(1 / (1 + Math.exp(-sum))); // Sigmoid activation
                        }
                        output = newOutput;
                    }
                    return output[0];
                },
                train: function (inputs, targets) {
                    // Simplified backpropagation
                    // In a real implementation, this would be more sophisticated
                    for (let i = 0; i < inputs.length; i++) {
                        let prediction = this.predict(inputs[i]);
                        let error = targets[i] - prediction;

                        // Update weights (simplified)
                        for (let layer of this.layers) {
                            for (let j = 0; j < layer.weights.length; j++) {
                                layer.weights[j] += 0.1 * error * prediction * (1 - prediction);
                            }
                        }
                    }
                }
            };
        }

        // Initialize Markov chains
        function initializeMarkovChains() {
            // Create Markov chains for different aspects of the game
            markovChains = {
                color: { RED: { RED: 0, BLACK: 0 }, BLACK: { RED: 0, BLACK: 0 } },
                dozen: { '1': { '1': 0, '2': 0, '3': 0 }, '2': { '1': 0, '2': 0, '3': 0 }, '3': { '1': 0, '2': 0, '3': 0 } },
                column: { '1': { '1': 0, '2': 0, '3': 0 }, '2': { '1': 0, '2': 0, '3': 0 }, '3': { '1': 0, '2': 0, '3': 0 } },
                parity: { EVEN: { EVEN: 0, ODD: 0 }, ODD: { EVEN: 0, ODD: 0 } },
                range: { LOW: { LOW: 0, HIGH: 0 }, HIGH: { LOW: 0, HIGH: 0 } }
            };
        }

        // Update Markov chains with new data
        function updateMarkovChains() {
            if (history.length < 2) return;

            for (let i = 1; i < history.length; i++) {
                const prev = history[i - 1];
                const curr = history[i];

                // Update color chain
                if (prev.color !== 'GREEN' && curr.color !== 'GREEN') {
                    markovChains.color[prev.color][curr.color]++;
                }

                // Update dozen chain
                if (prev.dozen > 0 && curr.dozen > 0) {
                    markovChains.dozen[prev.dozen][curr.dozen]++;
                }

                // Update column chain
                if (prev.col > 0 && curr.col > 0) {
                    markovChains.column[prev.col][curr.col]++;
                }

                // Update parity chain
                if (prev.parity !== 'ZERO' && curr.parity !== 'ZERO') {
                    markovChains.parity[prev.parity][curr.parity]++;
                }

                // Update range chain
                if (prev.range !== 'ZERO' && curr.range !== 'ZERO') {
                    markovChains.range[prev.range][curr.range]++;
                }
            }
        }

        // Predict using Markov chains
        function predictWithMarkov(lastState, chainType) {
            if (!lastState || !markovChains[chainType] || !markovChains[chainType][lastState]) {
                return null;
            }

            const chain = markovChains[chainType][lastState];
            const total = Object.values(chain).reduce((sum, count) => sum + count, 0);

            if (total === 0) return null;

            // Find the most likely next state
            let maxProb = 0;
            let prediction = null;

            for (const [state, count] of Object.entries(chain)) {
                const prob = count / total;
                if (prob > maxProb) {
                    maxProb = prob;
                    prediction = state;
                }
            }

            return { prediction, confidence: maxProb * 100 };
        }

        // Train neural network with historical data
        function trainNeuralNetwork() {
            if (!neuralNetwork || history.length < 10) return;

            // Prepare training data
            const inputs = [];
            const targets = [];

            for (let i = 5; i < history.length; i++) {
                // Create input features from the last 5 spins
                const features = [];
                for (let j = i - 5; j < i; j++) {
                    // Normalize features
                    features.push(history[j].n / 36); // Normalized number
                    features.push(history[j].color === 'RED' ? 1 : 0); // Is red
                    features.push(history[j].color === 'BLACK' ? 1 : 0); // Is black
                    features.push(history[j].dozen / 3); // Normalized dozen
                    features.push(history[j].col / 3); // Normalized column
                }

                // Target is the next spin's color (1 for red, 0 for black)
                const target = history[i].color === 'RED' ? 1 : 0;

                inputs.push(features);
                targets.push(target);
            }

            // Train the network
            neuralNetwork.train(inputs, targets);

            // Update learning progress
            learningProgress = Math.min(100, history.length / 2);
            document.getElementById('learningMetric').textContent = learningProgress.toFixed(0) + '%';
        }

        // Predict using neural network
        function predictWithNeural() {
            if (!neuralNetwork || history.length < 5) return null;

            // Create input features from the last 5 spins
            const features = [];
            for (let i = history.length - 5; i < history.length; i++) {
                // Normalize features
                features.push(history[i].n / 36); // Normalized number
                features.push(history[i].color === 'RED' ? 1 : 0); // Is red
                features.push(history[i].color === 'BLACK' ? 1 : 0); // Is black
                features.push(history[i].dozen / 3); // Normalized dozen
                features.push(history[i].col / 3); // Normalized column
            }

            // Get prediction
            const prediction = neuralNetwork.predict(features);
            const confidence = Math.abs(prediction - 0.5) * 200; // Convert to 0-100 scale

            return {
                prediction: prediction > 0.5 ? 'RED' : 'BLACK',
                confidence: Math.min(95, confidence)
            };
        }

        // Ensemble prediction method
        function predictWithEnsemble() {
            // This combines multiple prediction methods
            const predictions = {
                RED: 0,
                BLACK: 0
            };

            // Weight each prediction method
            const weights = {
                frequency: 0.2,
                streak: 0.15,
                pattern: 0.25,
                regression: 0.2,
                hotCold: 0.2
            };

            // Frequency prediction
            const counts = { RED: 0, BLACK: 0 };
            history.forEach(h => {
                if (h.color !== 'GREEN') counts[h.color]++;
            });
            const totalColors = counts.RED + counts.BLACK;
            if (totalColors > 0) {
                const rRatio = counts.RED / totalColors;
                if (rRatio > 0.5) {
                    predictions.BLACK += weights.frequency * (rRatio - 0.5) * 2;
                } else {
                    predictions.RED += weights.frequency * (0.5 - rRatio) * 2;
                }
            }

            // Streak prediction
            const lastCol = history[history.length - 1].color;
            let streakSize = 1;
            for (let i = history.length - 2; i >= 0; i--) {
                if (history[i].color === lastCol) streakSize++; else break;
            }
            if (streakSize >= 3) {
                if (lastCol === 'RED') {
                    predictions.BLACK += weights.streak * Math.min(1, streakSize / 10);
                } else {
                    predictions.RED += weights.streak * Math.min(1, streakSize / 10);
                }
            }

            // Pattern prediction
            for (let patternLength = 4; patternLength <= 8; patternLength++) {
                if (history.length > patternLength + 1) {
                    const lastPattern = history.slice(-patternLength).map(h => h.color[0]).join('');
                    let patternMatches = { RED: 0, BLACK: 0 };

                    for (let i = 0; i < history.length - patternLength - 1; i++) {
                        const pattern = Array.from({ length: patternLength }, (_, j) => history[i + j].color[0]).join('');
                        if (pattern === lastPattern) {
                            const nextColor = history[i + patternLength].color;
                            if (nextColor === 'RED') patternMatches.RED++;
                            else if (nextColor === 'BLACK') patternMatches.BLACK++;
                        }
                    }

                    const minMatches = Math.max(1, Math.floor(patternLength / 3));
                    if (patternMatches.RED > patternMatches.BLACK && patternMatches.RED >= minMatches) {
                        predictions.RED += weights.pattern * (patternLength / 10) * (patternMatches.RED / (patternMatches.RED + patternMatches.BLACK));
                    } else if (patternMatches.BLACK > patternMatches.RED && patternMatches.BLACK >= minMatches) {
                        predictions.BLACK += weights.pattern * (patternLength / 10) * (patternMatches.BLACK / (patternMatches.RED + patternMatches.BLACK));
                    }
                }
            }

            // Regression to mean
            if (totalColors > 10) {
                const rRatio = counts.RED / totalColors;
                if (rRatio > 0.55) {
                    predictions.BLACK += weights.regression * (rRatio - 0.55) * 2;
                } else if (rRatio < 0.45) {
                    predictions.RED += weights.regression * (0.45 - rRatio) * 2;
                }
            }

            // Hot/Cold prediction
            const numCounts = {};
            history.forEach(h => {
                numCounts[h.n] = (numCounts[h.n] || 0) + 1;
            });
            const hot = Object.entries(numCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);
            const cold = Object.entries(numCounts).sort((a, b) => a[1] - b[1]).slice(0, 5);

            hot.forEach(([num, count]) => {
                const color = getColor(parseInt(num));
                if (color !== 'GREEN') {
                    predictions[color] += weights.hotCold * 0.1 * count;
                }
            });

            cold.forEach(([num, count]) => {
                const color = getColor(parseInt(num));
                if (color !== 'GREEN') {
                    predictions[color] += weights.hotCold * 0.05;
                }
            });

            // Determine final prediction
            const total = predictions.RED + predictions.BLACK;
            if (total === 0) return { prediction: Math.random() > 0.5 ? 'RED' : 'BLACK', confidence: 50 };

            const finalPrediction = predictions.RED > predictions.BLACK ? 'RED' : 'BLACK';
            const confidence = Math.min(95, Math.abs(predictions.RED - predictions.BLACK) / total * 100 + 50);

            return { prediction: finalPrediction, confidence };
        }

        // Update AI model weights based on performance
        function updateModelWeights() {
            if (predictionHistory.length < 10) return;

            // Calculate accuracy for each model
            const modelAccuracy = {
                ensemble: 0,
                neural: 0,
                markov: 0
            };

            let ensembleCount = 0, neuralCount = 0, markovCount = 0;
            let ensembleCorrect = 0, neuralCorrect = 0, markovCorrect = 0;

            predictionHistory.forEach(pred => {
                if (pred.ensemble) {
                    ensembleCount++;
                    if (pred.ensemble.prediction === pred.actual) ensembleCorrect++;
                }
                if (pred.neural) {
                    neuralCount++;
                    if (pred.neural.prediction === pred.actual) neuralCorrect++;
                }
                if (pred.markov) {
                    markovCount++;
                    if (pred.markov.prediction === pred.actual) markovCorrect++;
                }
            });

            if (ensembleCount > 0) modelAccuracy.ensemble = ensembleCorrect / ensembleCount;
            if (neuralCount > 0) modelAccuracy.neural = neuralCorrect / neuralCount;
            if (markovCount > 0) modelAccuracy.markov = markovCorrect / markovCount;

            // Update weights based on accuracy
            const totalAccuracy = modelAccuracy.ensemble + modelAccuracy.neural + modelAccuracy.markov;
            if (totalAccuracy > 0) {
                ensembleWeight = modelAccuracy.ensemble / totalAccuracy;
                neuralWeight = modelAccuracy.neural / totalAccuracy;
                markovWeight = modelAccuracy.markov / totalAccuracy;

                // Update UI
                document.getElementById('ensembleWeight').style.width = (ensembleWeight * 100) + '%';
                document.getElementById('ensemblePercent').textContent = (ensembleWeight * 100).toFixed(0) + '%';
                document.getElementById('neuralWeight').style.width = (neuralWeight * 100) + '%';
                document.getElementById('neuralPercent').textContent = (neuralWeight * 100).toFixed(0) + '%';
                document.getElementById('markovWeight').style.width = (markovWeight * 100) + '%';
                document.getElementById('markovPercent').textContent = (markovWeight * 100).toFixed(0) + '%';
            }
        }

        // Generate AI recommendation
        function generateAIRecommendation() {
            if (!aiEnabled || history.length < 5) {
                document.getElementById('aiRecommendation').textContent = 'Insufficient data for AI recommendation';
                document.getElementById('aiConfidenceFill').style.width = '0%';
                return;
            }

            // Get predictions from all models
            const ensemblePred = predictWithEnsemble();
            const neuralPred = predictWithNeural();
            const markovPred = predictWithMarkov(history[history.length - 1].color, 'color');

            // Store predictions for learning
            predictionHistory.push({
                ensemble: ensemblePred,
                neural: neuralPred,
                markov: markovPred,
                actual: null // Will be filled when the next result is known
            });

            // Combine predictions using weights
            let redScore = 0, blackScore = 0;

            if (ensemblePred) {
                if (ensemblePred.prediction === 'RED') {
                    redScore += ensembleWeight * ensemblePred.confidence;
                } else {
                    blackScore += ensembleWeight * ensemblePred.confidence;
                }
            }

            if (neuralPred) {
                if (neuralPred.prediction === 'RED') {
                    redScore += neuralWeight * neuralPred.confidence;
                } else {
                    blackScore += neuralWeight * neuralPred.confidence;
                }
            }

            if (markovPred) {
                if (markovPred.prediction === 'RED') {
                    redScore += markovWeight * markovPred.confidence;
                } else {
                    blackScore += markovWeight * markovPred.confidence;
                }
            }

            // Determine final prediction
            const finalPrediction = redScore > blackScore ? 'RED' : 'BLACK';
            const confidence = Math.max(redScore, blackScore);

            // Update AI recommendation UI
            document.getElementById('aiRecommendation').textContent = `BET ON ${finalPrediction}`;
            document.getElementById('aiConfidenceFill').style.width = confidence + '%';

            // Update metrics
            aiConfidence = confidence;
            document.getElementById('confidenceMetric').textContent = confidence.toFixed(0) + '%';

            // Generate AI insight
            generateAIInsight(ensemblePred, neuralPred, markovPred, finalPrediction);

            return { prediction: finalPrediction, confidence };
        }

        // Generate AI insight
        function generateAIInsight(ensemblePred, neuralPred, markovPred, finalPrediction) {
            let insight = 'AI Analysis: ';
            const insights = [];

            if (ensemblePred) {
                insights.push(`Ensemble model suggests ${ensemblePred.prediction} with ${ensemblePred.confidence.toFixed(0)}% confidence`);
            }

            if (neuralPred) {
                insights.push(`Neural network suggests ${neuralPred.prediction} with ${neuralPred.confidence.toFixed(0)}% confidence`);
            }

            if (markovPred) {
                insights.push(`Markov chain suggests ${markovPred.prediction} with ${markovPred.confidence.toFixed(0)}% confidence`);
            }

            if (insights.length > 0) {
                insight += insights.join('. ');
            } else {
                insight = 'AI models are analyzing patterns...';
            }

            document.getElementById('aiInsight').textContent = insight;
        }

        // Update AI accuracy
        function updateAIAccuracy() {
            if (predictionHistory.length < 10) return;

            let correct = 0;
            predictionHistory.forEach(pred => {
                if (pred.actual && pred.ensemble && pred.ensemble.prediction === pred.actual) {
                    correct++;
                }
            });

            aiAccuracy = correct / predictionHistory.length * 100;
            document.getElementById('accuracyMetric').textContent = aiAccuracy.toFixed(0) + '%';
        }

        const getOrdinal = (n) => {
            if (n == 1) return "1st";
            if (n == 2) return "2nd";
            if (n == 3) return "3rd";
            return n;
        };

        const getColor = (n) => n === 0 ? 'GREEN' : (redNums.includes(n) ? 'RED' : 'BLACK');
        const getDozen = (n) => n === 0 ? 0 : Math.ceil(n / 12);
        const getCol = (n) => n === 0 ? 0 : (n % 3 === 0 ? 3 : n % 3);
        const getParity = (n) => n === 0 ? 'ZERO' : (n % 2 === 0 ? 'EVEN' : 'ODD');
        const getRange = (n) => n === 0 ? 'ZERO' : (n <= 18 ? 'LOW' : 'HIGH');

        // Initialize roulette board
        function initializeBoard() {
            const zeroContainer = document.getElementById('boardZeroContainer');
            const board = document.getElementById('rouletteBoard');
            const columnBets = document.getElementById('columnBets');

            // Add zero
            const zero = document.createElement('div');
            zero.className = 'board-zero board-green';
            zero.textContent = '0';
            zero.id = 'board-0';
            zero.onclick = () => { document.getElementById('commonInput').value = 0; addResult(); };
            zeroContainer.appendChild(zero);

            // Add numbers 1-36 in roulette layout (3 rows, 12 columns)
            // Rows are:
            // 3, 6, 9, 12 ... 36
            // 2, 5, 8, 11 ... 35
            // 1, 4, 7, 10 ... 34
            const rows = [
                [3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36],
                [2, 5, 8, 11, 14, 17, 20, 23, 26, 29, 32, 35],
                [1, 4, 7, 10, 13, 16, 19, 22, 25, 28, 31, 34]
            ];

            rows.forEach(rowNums => {
                rowNums.forEach(num => {
                    const cell = document.createElement('div');
                    cell.className = `board-number board-${getColor(num).toLowerCase()}`;
                    cell.textContent = num;
                    cell.id = `board-${num}`;
                    cell.onclick = () => { document.getElementById('commonInput').value = num; addResult(); };
                    board.appendChild(cell);
                });
            });

            // Add 2 to 1 column bets (Top to Bottom mapping: Col 3, Col 2, Col 1)
            const colOrder = [3, 2, 1];
            colOrder.forEach(colNum => {
                const colBet = document.createElement('div');
                colBet.className = 'column-bet';
                colBet.id = `col${colNum}`;
                colBet.innerHTML = `<div style="text-align:center">2 to 1<br><span style="font-size:0.7em; opacity:0.8">${getOrdinal(colNum)} Col</span></div>`;
                columnBets.appendChild(colBet);
            });
        }

        function updateAsset() {
            asset = +document.getElementById('assetInput').value;
            document.getElementById('assetText').innerText = asset;
        }

        function addBet() {
            const input = document.getElementById('commonInput');
            const val = input.value;
            if (val === '') return;
            const n = parseInt(val);
            if (!isNaN(n) && n >= 0 && n <= 36) addNumber(n, true);
            input.value = '';
        }

        function addResult() {
            const input = document.getElementById('commonInput');
            const val = input.value;
            if (val === '') return;
            const n = parseInt(val);
            if (!isNaN(n) && n >= 0 && n <= 36) addNumber(n, false);
            input.value = '';
        }

        document.getElementById('commonInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') addResult(); // Default to adding result on Enter
        });

        function addNumber(n, isBet = false, skipUI = false) {
            const color = getColor(n);
            const dozen = getDozen(n);
            const col = getCol(n);
            const parity = getParity(n);
            const range = getRange(n);

            round++;
            let win = false;
            let resultText = 'NEUTRAL';
            let resultClass = 'neutral';

            // Asset calculation
            let currentAsset = history.length > 0 ? history[history.length - 1].totalAsset : asset;

            if (isBet && suggested !== '--' && color !== 'GREEN') {
                if (color === suggested) {
                    profit += currentBet;
                    wins++;
                    win = true;
                    resultText = 'WIN';
                    resultClass = 'win';
                } else {
                    loss += currentBet;
                    losses++;
                    resultText = 'LOSS';
                    resultClass = 'loss';
                }
                currentAsset = asset + profit - loss;
            } else if (!isBet) {
                resultText = 'HISTORICAL';
                resultClass = 'historical';
            }

            history.push({
                n,
                color,
                dozen,
                col,
                parity,
                range,
                totalAsset: currentAsset,
                currentBet,
                resultText,
                resultClass,
                isBet,
                capturedPrediction: {
                    color: suggested,
                    dozen: predictedDozen,
                    column: predictedColumn,
                    parity: predictedParity,
                    range: predictedRange
                }
            });

            // Update AI prediction history with actual result
            if (predictionHistory.length > 0 && !predictionHistory[predictionHistory.length - 1].actual) {
                predictionHistory[predictionHistory.length - 1].actual = color;
                updateAIAccuracy();
                updateModelWeights();
            }

            if (isBet) {
                const base = +document.getElementById('baseBet').value;
                const mode = document.getElementById('strategy').value;

                if (mode === 'flat') currentBet = base;
                else if (mode === 'martingale') currentBet = win ? base : currentBet * 2;
                else if (mode === 'anti') currentBet = win ? currentBet * 2 : base;
                else if (mode === 'fibonacci') {
                    if (win) fibonacciIndex = Math.max(0, fibonacciIndex - 2);
                    else fibonacciIndex = Math.min(fibonacciIndex + 1, fibonacciSequence.length - 1);
                    currentBet = base * fibonacciSequence[fibonacciIndex];
                }
                else if (mode === 'dalembert') {
                    if (win) currentBet = Math.max(base, currentBet - base);
                    else currentBet += base;
                }
            }

            if (!skipUI) {
                updateUI();
                checkAlerts();
            }
        }

        function updateUI(fullRefresh = false) {
            const log = document.getElementById('log');

            const getRowHtml = (last, i) => {
                const dataTypeIndicator = last.isBet ?
                    '<span class="data-type-indicator bet-indicator">BET</span>' :
                    '<span class="data-type-indicator historical-indicator">H</span>';

                const pred = last.capturedPrediction;
                const isColorMatch = pred.color !== '--' && last.color === pred.color;
                const isDozenMatch = pred.dozen !== '--' && last.dozen === parseInt(pred.dozen);
                const isColumnMatch = pred.column !== '--' && last.col === parseInt(pred.column);
                const isParityMatch = pred.parity !== '--' && last.parity === pred.parity;
                const isRangeMatch = pred.range !== '--' && last.range === pred.range;

                let predText = '';
                if (pred.color !== '--') predText += `<span class="${isColorMatch ? 'match-pill' : ''}">Col:${pred.color}</span> `;
                if (pred.dozen !== '--') predText += `<span class="${isDozenMatch ? 'match-pill' : ''}">D:${pred.dozen}</span> `;
                if (pred.column !== '--') predText += `<span class="${isColumnMatch ? 'match-pill' : ''}">C:${pred.column}</span> `;
                if (pred.parity !== '--') predText += `<span class="${isParityMatch ? 'match-pill' : ''}">O/E:${pred.parity}</span> `;
                if (pred.range !== '--') predText += `<span class="${isRangeMatch ? 'match-pill' : ''}">H/L:${pred.range}</span> `;

                return `<tr>
                    <td>${i + 1}</td>
                    <td style="font-weight:bold">${last.n}</td>
                    <td class="${last.color.toLowerCase()}">${last.color}</td>
                    <td>${last.dozen}</td>
                    <td>${last.col}</td>
                    <td>${last.parity}</td>
                    <td>${last.range}</td>
                    <td style="font-size:0.8em">${predText || '--'}</td>
                    <td><span class="win-indicator ${last.resultClass}">${last.resultText}</span></td>
                    <td>${dataTypeIndicator}</td>
                    <td>${last.totalAsset}</td>
                    <td>${last.isBet ? last.currentBet : '--'}</td>
                    <td style="color:${(profit - loss) >= 0 ? '#22c55e' : '#ef4444'}">${last.isBet ? (profit - loss) : '--'}</td>
                    <td>
                        <button class="delete-btn" onclick="deleteHistoryEntry(${i})" title="Delete Row">
                            <i class="fas fa-trash-alt"></i>
                        </button>
                    </td>
                </tr>`;
            };

            if (fullRefresh) {
                let html = '';
                history.forEach((last, i) => {
                    html = getRowHtml(last, i) + html;
                });
                log.innerHTML = html;
            } else {
                const last = history[history.length - 1];
                log.insertAdjacentHTML('afterbegin', getRowHtml(last, history.length - 1));
            }

            const grid = document.getElementById('colorGrid');
            grid.innerHTML = '';
            history.slice(-36).forEach(h => {
                const d = document.createElement('div');
                d.className = `cell ${h.color.toLowerCase()}`;
                d.innerText = h.n;
                grid.appendChild(d);
            });

            const netProfit = profit - loss;
            document.getElementById('assetText').innerText = asset + netProfit;
            document.getElementById('profitText').innerText = profit;
            document.getElementById('lossText').innerText = loss;
            document.getElementById('netProfitText').innerText = netProfit;
            document.getElementById('netProfitText').className = netProfit >= 0 ? 'stat-value profit-positive' : 'stat-value profit-negative';
            document.getElementById('nextBetText').innerText = currentBet;
            const total = wins + losses;
            document.getElementById('winRateText').innerText = total > 0 ? (wins / total * 100).toFixed(1) + '%' : '--';

            analyzeTrends();
            updateBoard();
        }

        function deleteHistoryEntry(index) {
            if (!confirm('Are you sure you want to delete this entry?')) return;

            // Remove the entry
            history.splice(index, 1);

            // Recalculate all stats from scratch
            profit = 0;
            loss = 0;
            wins = 0;
            losses = 0;
            round = history.length;

            let initial = parseFloat(document.getElementById('assetInput').value) || 1000;
            let runningAsset = initial;

            history.forEach(h => {
                if (h.isBet) {
                    if (h.resultText === 'WIN') {
                        profit += h.currentBet;
                        wins++;
                    } else if (h.resultText === 'LOSS') {
                        loss += h.currentBet;
                        losses++;
                    }
                }
                runningAsset = initial + profit - loss;
                h.totalAsset = runningAsset;
            });

            asset = initial;

            // Refresh UI
            updateUI(true);
            updateBoard();
        }

        function updateBoard() {
            // Clear all prediction highlights
            document.querySelectorAll('.board-number').forEach(cell => {
                cell.classList.remove('board-prediction', 'board-number-smart');
            });

            document.querySelectorAll('.betting-area, .dozen-area, .column-bet').forEach(area => {
                area.classList.remove('prediction', 'dozen-prediction', 'column-prediction',
                    'parity-prediction', 'range-prediction');
            });

            // Highlight predicted color
            if (suggested !== '--') {
                document.querySelectorAll(`.board-${suggested.toLowerCase()}`).forEach(cell => {
                    cell.classList.add('board-prediction');
                });
                document.getElementById(suggested.toLowerCase())?.classList.add('prediction');
            }

            // Highlight predicted dozen
            if (predictedDozen !== '--') {
                document.getElementById(`dozen${predictedDozen}`)?.classList.add('prediction', 'dozen-prediction');

                // Highlight numbers in the predicted dozen
                for (let i = 1; i <= 36; i++) {
                    if (getDozen(i) === parseInt(predictedDozen)) {
                        document.getElementById(`board-${i}`)?.classList.add('board-prediction');
                    }
                }
            }

            // Highlight predicted column
            if (predictedColumn !== '--') {
                document.getElementById(`col${predictedColumn}`)?.classList.add('prediction', 'column-prediction');

                // Highlight numbers in the predicted column
                for (let i = 1; i <= 36; i++) {
                    if (getCol(i) === parseInt(predictedColumn)) {
                        document.getElementById(`board-${i}`)?.classList.add('board-prediction');
                    }
                }
            }

            // Highlight predicted parity
            if (predictedParity !== '--') {
                document.getElementById(predictedParity.toLowerCase())?.classList.add('prediction', 'parity-prediction');

                // Highlight numbers with the predicted parity
                for (let i = 1; i <= 36; i++) {
                    if (getParity(i) === predictedParity) {
                        document.getElementById(`board-${i}`)?.classList.add('board-prediction');
                    }
                }
            }

            // Highlight predicted range
            if (predictedRange !== '--') {
                document.getElementById(predictedRange.toLowerCase())?.classList.add('prediction', 'range-prediction');

                // Highlight numbers in the predicted range
                for (let i = 1; i <= 36; i++) {
                    if (getRange(i) === predictedRange) {
                        document.getElementById(`board-${i}`)?.classList.add('board-prediction');
                    }
                }
            }

            // Highlight Smart Numbers (Multi-criteria matches)
            predictedNumbers.forEach(item => {
                const cell = document.getElementById(`board-${item.n}`);
                if (cell) cell.classList.add('board-number-smart');
            });
        }

        function analyzeTrends() {
            if (history.length < 1) return;

            const counts = { RED: 0, BLACK: 0, EVEN: 0, ODD: 0, LOW: 0, HIGH: 0, D1: 0, D2: 0, D3: 0, C1: 0, C2: 0, C3: 0 };
            const numCounts = {};
            history.forEach(h => {
                if (h.color !== 'GREEN') counts[h.color]++;
                if (h.parity !== 'ZERO') counts[h.parity]++;
                if (h.range !== 'ZERO') counts[h.range]++;
                if (h.dozen > 0) counts['D' + h.dozen]++;
                if (h.col > 0) counts['C' + h.col]++;
                numCounts[h.n] = (numCounts[h.n] || 0) + 1;
            });

            // Display Stats
            const adv = document.getElementById('advanceStats');
            adv.innerHTML = `
                <div class="stat-item"><div class="stat-label">Dozens Hit</div><div class="stat-value">${counts.D1}:${counts.D2}:${counts.D3}</div></div>
                <div class="stat-item"><div class="stat-label">Cols Hit</div><div class="stat-value">${counts.C1}:${counts.C2}:${counts.C3}</div></div>
                <div class="stat-item"><div class="stat-label">E/O Split</div><div class="stat-value">${counts.EVEN}/${counts.ODD}</div></div>
                <div class="stat-item"><div class="stat-label">L/H Split</div><div class="stat-value">${counts.LOW}/${counts.HIGH}</div></div>
            `;

            // Hot Numbers
            const hot = Object.entries(numCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);
            document.getElementById('hotNumbers').innerHTML = '<span>HOT:</span>' + hot.map(x => `<span class="hot-num">${x[0]} (x${x[1]})</span>`).join('');

            // Update AI models
            if (aiEnabled) {
                updateMarkovChains();
                trainNeuralNetwork();
                const aiRecommendation = generateAIRecommendation();
                if (aiRecommendation) {
                    suggested = aiRecommendation.prediction;
                    document.getElementById('suggestion').innerText = `BET ${suggested}`;
                    document.getElementById('confidence').innerText = `Confidence: ${aiRecommendation.confidence.toFixed(0)}%`;
                }
            } else {
                // Use traditional prediction methods when AI is disabled
                traditionalPrediction(counts, numCounts);
            }

            // Streak Analysis
            const lastCol = history[history.length - 1].color;
            let streakSize = 1;
            for (let i = history.length - 2; i >= 0; i--) {
                if (history[i].color === lastCol) streakSize++; else break;
            }
            document.getElementById('streak').innerText = `Streak: ${lastCol} x${streakSize}`;

            // Alternation Warning
            let alt = true;
            if (history.length >= 5) {
                for (let i = history.length - 1; i > history.length - 5; i--) {
                    if (history[i].color === history[i - 1].color) alt = false;
                }
            } else alt = false;
            document.getElementById('alternation').innerText = alt ? "⚠️ Alternation Sync Detected!" : "";

            // Dozen Analysis
            analyzeDozen(counts, numCounts);

            // Column Analysis
            analyzeColumn(counts, numCounts);

            // Parity Analysis
            analyzeParity(counts, numCounts);

            // Range Analysis
            analyzeRange(counts, numCounts);

            // Smart Number Prediction
            predictSmartNumbers(numCounts);

            // Update AI Analysis Panel
            updateAIAnalysisPanel();

            // Sam Pattern Override
            if (samPatternActive && history.length > 0) {
                applySamLogic();
            }
        }

        function applySamLogic() {
            const last = history[history.length - 1];

            // Predict last results as next
            suggested = last.color;
            predictedDozen = last.dozen.toString();
            predictedColumn = last.col.toString();
            predictedParity = last.parity;
            predictedRange = last.range;

            // Update UI with Sam Predictions
            document.getElementById('suggestion').innerText = `BET ${suggested}`;
            document.getElementById('confidence').innerText = `Sam Logic: 100% (Mirror)`;
            document.getElementById('reasoning').innerText = `Basis: Sam Pattern (Last Result)`;

            document.getElementById('dozenPrediction').innerText = `${getOrdinal(predictedDozen)} Dozen`;
            document.getElementById('dozenConfidence').innerText = `Sam Logic: 100%`;

            document.getElementById('columnPrediction').innerText = `${getOrdinal(predictedColumn)} Column`;
            document.getElementById('columnConfidence').innerText = `Sam Logic: 100%`;

            document.getElementById('parityPrediction').innerText = predictedParity;
            document.getElementById('parityConfidence').innerText = `Sam Logic: 100%`;

            document.getElementById('rangePrediction').innerText = predictedRange;
            document.getElementById('rangeConfidence').innerText = `Sam Logic: 100%`;

            // Re-run Smart Number prediction with Sam values
            const numCounts = {};
            history.forEach(h => {
                numCounts[h.n] = (numCounts[h.n] || 0) + 1;
            });
            predictSmartNumbers(numCounts);

            // Update the board highlights
            updateBoard();

            // Update AI Analysis panel
            document.getElementById('aiAnalysis').innerHTML = '<div class="analysis-item" style="color:var(--success); font-weight:bold;">SAM PATTERN ACTIVE: All predictions are set to mirror the last result.</div>';
            document.getElementById('aiConfidenceBar').style.width = '100%';
        }

        function traditionalPrediction(counts, numCounts) {
            // ENHANCED AI PREDICTION ENGINE WITH 1-16 SPIN PATTERNS
            let redWeight = 0, blackWeight = 0;
            let reason = "Random Balance";
            let analysisDetails = [];

            // Initialize prediction weights for different categories
            let dozenWeights = { 1: 0, 2: 0, 3: 0 };
            let columnWeights = { 1: 0, 2: 0, 3: 0 };
            let parityWeights = { EVEN: 0, ODD: 0 };
            let rangeWeights = { LOW: 0, HIGH: 0 };

            // 1. Color Frequency Drift (Regression to mean)
            const totalColors = counts.RED + counts.BLACK;
            if (totalColors > 10) {
                const rRatio = counts.RED / totalColors;
                if (rRatio > 0.55) {
                    blackWeight += 2;
                    reason = "Color Frequency Regression";
                    analysisDetails.push(`Red dominance (${(rRatio * 100).toFixed(1)}%) suggests black is due`);
                }
                else if (rRatio < 0.45) {
                    redWeight += 2;
                    reason = "Color Frequency Regression";
                    analysisDetails.push(`Black dominance (${((1 - rRatio) * 100).toFixed(1)}%) suggests red is due`);
                }
            }

            // 2. Streak Analysis
            const lastCol = history[history.length - 1].color;
            let streakSize = 1;
            for (let i = history.length - 2; i >= 0; i--) {
                if (history[i].color === lastCol) streakSize++; else break;
            }
            if (streakSize >= 3) {
                if (lastCol === 'RED') {
                    blackWeight += (streakSize * 1.5);
                    reason = "Streak Break Pattern";
                    analysisDetails.push(`${streakSize}-spin red streak has ${Math.min(90, streakSize * 15)}% chance of breaking`);
                }
                else {
                    redWeight += (streakSize * 1.5);
                    reason = "Streak Break Pattern";
                    analysisDetails.push(`${streakSize}-spin black streak has ${Math.min(90, streakSize * 15)}% chance of breaking`);
                }
            }

            // 3-16. Pattern Recognition for 1-16 spins
            for (let patternLength = 1; patternLength <= 16; patternLength++) {
                if (patternLength === 14) continue; // Skip 14 as requested

                if (history.length > patternLength + 1) {
                    const lastPattern = history.slice(-patternLength).map(h => h.color[0]).join('');
                    let patternMatches = { RED: 0, BLACK: 0 };

                    for (let i = 0; i < history.length - patternLength - 1; i++) {
                        const pattern = Array.from({ length: patternLength }, (_, j) => history[i + j].color[0]).join('');
                        if (pattern === lastPattern) {
                            const nextColor = history[i + patternLength].color;
                            if (nextColor === 'RED') patternMatches.RED++;
                            else if (nextColor === 'BLACK') patternMatches.BLACK++;
                        }
                    }

                    const minMatches = Math.max(1, Math.floor(patternLength / 3));
                    if (patternMatches.RED > patternMatches.BLACK && patternMatches.RED >= minMatches) {
                        redWeight += (patternLength * 0.5);
                        if (patternLength >= 4) {
                            reason = `${patternLength}-Spin Pattern Recognition`;
                            analysisDetails.push(`<span class="pattern-indicator pattern-${Math.min(patternLength, 5)}-indicator">${patternLength}-SPIN</span> Pattern "${lastPattern}" has ${patternMatches.RED} red continuations vs ${patternMatches.BLACK} black`);
                        }
                    } else if (patternMatches.BLACK > patternMatches.RED && patternMatches.BLACK >= minMatches) {
                        blackWeight += (patternLength * 0.5);
                        if (patternLength >= 4) {
                            reason = `${patternLength}-Spin Pattern Recognition`;
                            analysisDetails.push(`<span class="pattern-indicator pattern-${Math.min(patternLength, 5)}-indicator">${patternLength}-SPIN</span> Pattern "${lastPattern}" has ${patternMatches.BLACK} black continuations vs ${patternMatches.RED} red`);
                        }
                    }
                }
            }

            // 17. Dozen Analysis - Pattern Recognition
            for (let patternLength = 1; patternLength <= 8; patternLength++) {
                if (history.length > patternLength + 1) {
                    const lastPattern = history.slice(-patternLength).map(h => h.dozen).join(',');
                    let patternMatches = { 1: 0, 2: 0, 3: 0 };

                    for (let i = 0; i < history.length - patternLength - 1; i++) {
                        const pattern = Array.from({ length: patternLength }, (_, j) => history[i + j].dozen).join(',');
                        if (pattern === lastPattern) {
                            const nextDozen = history[i + patternLength].dozen;
                            if (nextDozen > 0) patternMatches[nextDozen]++;
                        }
                    }

                    const minMatches = 1;
                    Object.keys(patternMatches).forEach(d => {
                        if (patternMatches[d] >= minMatches) {
                            dozenWeights[d] += (patternLength * 0.4 * patternMatches[d]);
                        }
                    });
                }
            }

            // 18. Column Analysis - Pattern Recognition
            for (let patternLength = 1; patternLength <= 8; patternLength++) {
                if (history.length > patternLength + 1) {
                    const lastPattern = history.slice(-patternLength).map(h => h.col).join(',');
                    let patternMatches = { 1: 0, 2: 0, 3: 0 };

                    for (let i = 0; i < history.length - patternLength - 1; i++) {
                        const pattern = Array.from({ length: patternLength }, (_, j) => history[i + j].col).join(',');
                        if (pattern === lastPattern) {
                            const nextCol = history[i + patternLength].col;
                            if (nextCol > 0) patternMatches[nextCol]++;
                        }
                    }

                    const minMatches = 1;
                    Object.keys(patternMatches).forEach(c => {
                        if (patternMatches[c] >= minMatches) {
                            columnWeights[c] += (patternLength * 0.4 * patternMatches[c]);
                        }
                    });
                }
            }

            // 19. Parity Analysis - Pattern Recognition
            for (let patternLength = 1; patternLength <= 10; patternLength++) {
                if (history.length > patternLength + 1) {
                    const lastPattern = history.slice(-patternLength).map(h => h.parity[0]).join('');
                    let patternMatches = { EVEN: 0, ODD: 0 };

                    for (let i = 0; i < history.length - patternLength - 1; i++) {
                        const pattern = Array.from({ length: patternLength }, (_, j) => history[i + j].parity[0]).join('');
                        if (pattern === lastPattern) {
                            const nextParity = history[i + patternLength].parity;
                            if (nextParity !== 'ZERO') patternMatches[nextParity]++;
                        }
                    }

                    if (patternMatches.EVEN > patternMatches.ODD) parityWeights.EVEN += (patternLength * 0.3);
                    else if (patternMatches.ODD > patternMatches.EVEN) parityWeights.ODD += (patternLength * 0.3);
                }
            }

            // 20. Range Analysis - Pattern Recognition
            for (let patternLength = 1; patternLength <= 10; patternLength++) {
                if (history.length > patternLength + 1) {
                    const lastPattern = history.slice(-patternLength).map(h => h.range[0]).join('');
                    let patternMatches = { LOW: 0, HIGH: 0 };

                    for (let i = 0; i < history.length - patternLength - 1; i++) {
                        const pattern = Array.from({ length: patternLength }, (_, j) => history[i + j].range[0]).join('');
                        if (pattern === lastPattern) {
                            const nextRange = history[i + patternLength].range;
                            if (nextRange !== 'ZERO') patternMatches[nextRange]++;
                        }
                    }

                    if (patternMatches.LOW > patternMatches.HIGH) rangeWeights.LOW += (patternLength * 0.3);
                    else if (patternMatches.HIGH > patternMatches.LOW) rangeWeights.HIGH += (patternLength * 0.3);
                }
            }

            // Static regression logic
            if (history.length > 12) {
                const recentDozens = history.slice(-12).map(h => h.dozen).filter(d => d > 0);
                const dzCounts = { 1: 0, 2: 0, 3: 0 };
                recentDozens.forEach(d => dzCounts[d]++);
                const minDz = Object.keys(dzCounts).reduce((a, b) => dzCounts[a] < dzCounts[b] ? a : b);
                if (dzCounts[minDz] === 0) {
                    dozenWeights[minDz] += 5;
                    analysisDetails.push(`Dozen ${minDz} is overdue (0 hits in 12)`);
                }

                const recentCols = history.slice(-12).map(h => h.col).filter(c => c > 0);
                const clCounts = { 1: 0, 2: 0, 3: 0 };
                recentCols.forEach(c => clCounts[c]++);
                const minCl = Object.keys(clCounts).reduce((a, b) => clCounts[a] < clCounts[b] ? a : b);
                if (clCounts[minCl] === 0) {
                    columnWeights[minCl] += 5;
                    analysisDetails.push(`Column ${minCl} is overdue (0 hits in 12)`);
                }
            }

            // Final Color Decision
            suggested = redWeight > blackWeight ? 'RED' : (blackWeight > redWeight ? 'BLACK' : (counts.RED > counts.BLACK ? 'BLACK' : 'RED'));
            const weightDiff = Math.abs(redWeight - blackWeight);
            const confVal = Math.min(Math.max((weightDiff * 8) + 45, 50), 95).toFixed(0);

            // Update UI with predictions
            document.getElementById('suggestion').innerText = `BET ${suggested}`;
            document.getElementById('confidence').innerText = `Confidence: ${confVal}%`;
            document.getElementById('reasoning').innerText = `Basis: ${reason}`;

            // Update AI Analysis Panel
            document.getElementById('aiAnalysis').innerHTML = analysisDetails.length > 0 ?
                analysisDetails.map(detail => `<div class="analysis-item">${detail}</div>`).join('') :
                '<div class="analysis-item">Insufficient data for detailed analysis</div>';

            // Update confidence bar
            document.getElementById('aiConfidenceBar').style.width = `${confVal}%`;

            // Store results for other prediction functions
            return {
                redWeight,
                blackWeight,
                dozenWeights,
                columnWeights,
                parityWeights,
                rangeWeights,
                analysisDetails
            };
        }

        function analyzeDozen(counts, numCounts) {
            let dozenWeights = { 1: 0, 2: 0, 3: 0 };

            // Pattern recognition for dozens
            for (let patternLength = 1; patternLength <= 8; patternLength++) {
                if (history.length > patternLength + 1) {
                    const lastPattern = history.slice(-patternLength).map(h => h.dozen).join(',');
                    let patternMatches = { 1: 0, 2: 0, 3: 0 };

                    for (let i = 0; i < history.length - patternLength - 1; i++) {
                        const pattern = Array.from({ length: patternLength }, (_, j) => history[i + j].dozen).join(',');
                        if (pattern === lastPattern) {
                            const nextDozen = history[i + patternLength].dozen;
                            if (nextDozen > 0) patternMatches[nextDozen]++;
                        }
                    }

                    const minMatches = 1;
                    Object.keys(patternMatches).forEach(d => {
                        if (patternMatches[d] >= minMatches) {
                            dozenWeights[d] += (patternLength * 0.4 * patternMatches[d]);
                        }
                    });
                }
            }

            // Static regression logic
            if (history.length > 12) {
                const recentDozens = history.slice(-12).map(h => h.dozen).filter(d => d > 0);
                const dzCounts = { 1: 0, 2: 0, 3: 0 };
                recentDozens.forEach(d => dzCounts[d]++);
                const minDz = Object.keys(dzCounts).reduce((a, b) => dzCounts[a] < dzCounts[b] ? a : b);
                if (dzCounts[minDz] === 0) {
                    dozenWeights[minDz] += 5;
                }
            }

            // Final Dozen Decision
            const maxDozenWeight = Math.max(...Object.values(dozenWeights));
            if (maxDozenWeight > 0) {
                predictedDozen = Object.keys(dozenWeights).find(key => dozenWeights[key] === maxDozenWeight);
                dozenConfidence = Math.min(Math.max((maxDozenWeight * 12) + 40, 50), 95).toFixed(0);
            } else {
                predictedDozen = '--';
                dozenConfidence = 0;
            }

            // Update UI
            document.getElementById('dozenPrediction').innerText = predictedDozen !== '--' ? `${getOrdinal(predictedDozen)} Dozen` : '--';
            document.getElementById('dozenConfidence').innerText = predictedDozen !== '--' ? `Confidence: ${dozenConfidence}%` : '--';
        }

        function analyzeColumn(counts, numCounts) {
            let columnWeights = { 1: 0, 2: 0, 3: 0 };

            // Pattern recognition for columns
            for (let patternLength = 1; patternLength <= 8; patternLength++) {
                if (history.length > patternLength + 1) {
                    const lastPattern = history.slice(-patternLength).map(h => h.col).join(',');
                    let patternMatches = { 1: 0, 2: 0, 3: 0 };

                    for (let i = 0; i < history.length - patternLength - 1; i++) {
                        const pattern = Array.from({ length: patternLength }, (_, j) => history[i + j].col).join(',');
                        if (pattern === lastPattern) {
                            const nextCol = history[i + patternLength].col;
                            if (nextCol > 0) patternMatches[nextCol]++;
                        }
                    }

                    const minMatches = 1;
                    Object.keys(patternMatches).forEach(c => {
                        if (patternMatches[c] >= minMatches) {
                            columnWeights[c] += (patternLength * 0.4 * patternMatches[c]);
                        }
                    });
                }
            }

            // Static regression logic
            if (history.length > 12) {
                const recentCols = history.slice(-12).map(h => h.col).filter(c => c > 0);
                const clCounts = { 1: 0, 2: 0, 3: 0 };
                recentCols.forEach(c => clCounts[c]++);
                const minCl = Object.keys(clCounts).reduce((a, b) => clCounts[a] < clCounts[b] ? a : b);
                if (clCounts[minCl] === 0) {
                    columnWeights[minCl] += 5;
                }
            }

            // Final Column Decision
            const maxColumnWeight = Math.max(...Object.values(columnWeights));
            if (maxColumnWeight > 0) {
                predictedColumn = Object.keys(columnWeights).find(key => columnWeights[key] === maxColumnWeight);
                columnConfidence = Math.min(Math.max((maxColumnWeight * 12) + 40, 50), 95).toFixed(0);
            } else {
                predictedColumn = '--';
                columnConfidence = 0;
            }

            // Update UI
            document.getElementById('columnPrediction').innerText = predictedColumn !== '--' ? `${getOrdinal(predictedColumn)} Column` : '--';
            document.getElementById('columnConfidence').innerText = predictedColumn !== '--' ? `Confidence: ${columnConfidence}%` : '--';
        }

        function analyzeParity(counts, numCounts) {
            let parityWeights = { EVEN: 0, ODD: 0 };

            // Pattern recognition for parity
            for (let patternLength = 1; patternLength <= 10; patternLength++) {
                if (history.length > patternLength + 1) {
                    const lastPattern = history.slice(-patternLength).map(h => h.parity[0]).join('');
                    let patternMatches = { EVEN: 0, ODD: 0 };

                    for (let i = 0; i < history.length - patternLength - 1; i++) {
                        const pattern = Array.from({ length: patternLength }, (_, j) => history[i + j].parity[0]).join('');
                        if (pattern === lastPattern) {
                            const nextParity = history[i + patternLength].parity;
                            if (nextParity !== 'ZERO') patternMatches[nextParity]++;
                        }
                    }

                    if (patternMatches.EVEN > patternMatches.ODD) parityWeights.EVEN += (patternLength * 0.3);
                    else if (patternMatches.ODD > patternMatches.EVEN) parityWeights.ODD += (patternLength * 0.3);
                }
            }

            // Final Parity Decision
            const maxParityWeight = Math.max(...Object.values(parityWeights));
            if (maxParityWeight > 0) {
                predictedParity = Object.keys(parityWeights).find(key => parityWeights[key] === maxParityWeight);
                parityConfidence = Math.min(Math.max((maxParityWeight * 15) + 40, 50), 95).toFixed(0);
            } else {
                predictedParity = '--';
                parityConfidence = 0;
            }

            // Update UI
            document.getElementById('parityPrediction').innerText = predictedParity !== '--' ? predictedParity : '--';
            document.getElementById('parityConfidence').innerText = predictedParity !== '--' ? `Confidence: ${parityConfidence}%` : '--';
        }

        function analyzeRange(counts, numCounts) {
            let rangeWeights = { LOW: 0, HIGH: 0 };

            // Pattern recognition for range
            for (let patternLength = 1; patternLength <= 10; patternLength++) {
                if (history.length > patternLength + 1) {
                    const lastPattern = history.slice(-patternLength).map(h => h.range[0]).join('');
                    let patternMatches = { LOW: 0, HIGH: 0 };

                    for (let i = 0; i < history.length - patternLength - 1; i++) {
                        const pattern = Array.from({ length: patternLength }, (_, j) => history[i + j].range[0]).join('');
                        if (pattern === lastPattern) {
                            const nextRange = history[i + patternLength].range;
                            if (nextRange !== 'ZERO') patternMatches[nextRange]++;
                        }
                    }

                    if (patternMatches.LOW > patternMatches.HIGH) rangeWeights.LOW += (patternLength * 0.3);
                    else if (patternMatches.HIGH > patternMatches.LOW) rangeWeights.HIGH += (patternLength * 0.3);
                }
            }

            // Final Range Decision
            const maxRangeWeight = Math.max(...Object.values(rangeWeights));
            if (maxRangeWeight > 0) {
                predictedRange = Object.keys(rangeWeights).find(key => rangeWeights[key] === maxRangeWeight);
                rangeConfidence = Math.min(Math.max((maxRangeWeight * 15) + 40, 50), 95).toFixed(0);
            } else {
                predictedRange = '--';
                rangeConfidence = 0;
            }

            // Update UI
            document.getElementById('rangePrediction').innerText = predictedRange !== '--' ? predictedRange : '--';
            document.getElementById('rangeConfidence').innerText = predictedRange !== '--' ? `Confidence: ${rangeConfidence}%` : '--';
        }

        function predictSmartNumbers(numCounts) {
            // 21. Smart Number Prediction (Aggregated Scoring)
            const numberScores = [];
            let activeCriteriaCount = 0;
            if (suggested !== '--') activeCriteriaCount++;
            if (predictedDozen !== '--') activeCriteriaCount++;
            if (predictedColumn !== '--') activeCriteriaCount++;
            if (predictedParity !== '--') activeCriteriaCount++;
            if (predictedRange !== '--') activeCriteriaCount++;

            for (let i = 0; i <= 36; i++) {
                let score = 0;
                let reasons = [];
                let matchCount = 0;

                if (i === 0) {
                    // Zero logic: maybe give it a small weight if it hasn't appeared in a while
                    const lastZero = history.length - 1 - [...history].reverse().findIndex(h => h.n === 0);
                    if (lastZero > 50) { score += 1; reasons.push("Zero due"); }
                } else {
                    if (suggested !== '--' && getColor(i) === suggested) { score += 2; reasons.push("Color Match"); matchCount++; }
                    if (predictedDozen !== '--' && getDozen(i) === parseInt(predictedDozen)) { score += 3; reasons.push("Dozen Match"); matchCount++; }
                    if (predictedColumn !== '--' && getCol(i) === parseInt(predictedColumn)) { score += 3; reasons.push("Column Match"); matchCount++; }
                    if (predictedParity !== '--' && getParity(i) === predictedParity) { score += 1; reasons.push("Parity Match"); matchCount++; }
                    if (predictedRange !== '--' && getRange(i) === predictedRange) { score += 1; reasons.push("Range Match"); matchCount++; }

                    // Bonus for Hot numbers
                    if (numCounts[i] > 1) { score += 0.5; reasons.push("Hot Number"); }
                }

                let isPerfect = (matchCount === activeCriteriaCount && activeCriteriaCount >= 3);
                numberScores.push({ n: i, score, reasons, isPerfect });
            }

            predictedNumbers = numberScores
                .filter(s => s.score >= 5) // At least Dozen + Color or Column + Color match
                .sort((a, b) => b.score - a.score)
                .slice(0, 5);

            // Update Smart Numbers UI
            if (predictedNumbers.length > 0) {
                const top = predictedNumbers[0];
                document.getElementById('numberPrediction').innerHTML = predictedNumbers.map(s =>
                    s.isPerfect ? `<span style="color:gold; text-shadow: 0 0 10px gold;">★${s.n}★</span>` : s.n
                ).join(', ');

                let reasoningText = top.isPerfect ?
                    `<span style="color:gold; font-weight:bold;">PERFECT MATCH (${top.reasons.filter(r => r.includes('Match')).length}/${activeCriteriaCount})</span>: ` :
                    `Top match: `;
                document.getElementById('numberReasoning').innerHTML = reasoningText + top.reasons.join(', ');
            } else {
                document.getElementById('numberPrediction').innerText = '--';
                document.getElementById('numberReasoning').innerText = 'Low confidence for specific numbers';
            }
        }

        function updateAIAnalysisPanel() {
            if (!aiEnabled) {
                document.getElementById('aiAnalysis').innerHTML = '<div class="analysis-item">Advanced AI is disabled. Using traditional prediction methods.</div>';
                return;
            }

            let analysisDetails = [];

            // Add ensemble model insights
            if (ensembleWeight > 0.4) {
                analysisDetails.push(`<span class="ai-model-indicator model-ensemble">ENSEMBLE</span> model is dominant (${(ensembleWeight * 100).toFixed(0)}% weight)`);
            }

            // Add neural network insights
            if (neuralWeight > 0.3) {
                analysisDetails.push(`<span class="ai-model-indicator model-neural">NEURAL</span> network is learning patterns with ${(learningProgress).toFixed(0)}% progress`);
            }

            // Add Markov chain insights
            if (markovWeight > 0.25) {
                analysisDetails.push(`<span class="ai-model-indicator model-markov">MARKOV</span> chains are analyzing transition probabilities`);
            }

            // Add accuracy insights
            if (aiAccuracy > 60) {
                analysisDetails.push(`AI prediction accuracy is ${aiAccuracy.toFixed(0)}% (above random)`);
            } else if (aiAccuracy > 0) {
                analysisDetails.push(`AI prediction accuracy is ${aiAccuracy.toFixed(0)}% (learning in progress)`);
            }

            // Update UI
            document.getElementById('aiAnalysis').innerHTML = analysisDetails.length > 0 ?
                analysisDetails.map(detail => `<div class="analysis-item">${detail}</div>`).join('') :
                '<div class="analysis-item">AI is analyzing patterns...</div>';
        }

        function checkAlerts() {
            const target = +document.getElementById('target').value, sl = +document.getElementById('stoploss').value;
            const netProfit = profit - loss;
            if (netProfit >= target) alert('✅ PROFIT TARGET REACHED');
            else if (netProfit <= -sl) alert('⛔ STOP LOSS REACHED');
        }

        async function readImages(files) {
            document.getElementById('suggestion').innerText = "AI SCANNING...";
            for (const file of Array.from(files)) {
                try {
                    const result = await Tesseract.recognize(file, 'eng');
                    const nums = result.data.text.match(/\b([0-9]|[1-2][0-9]|3[0-6])\b/g);
                    if (nums) {
                        nums.forEach(n => addNumber(+n, false, true)); // skipUI
                        updateUI(true); // fullRefresh after each image for progress feedback
                    }
                } catch (e) { console.error('OCR Error:', e); }
            }
        }

        function exportData() {
            // Create the data structure with the requested fields
            const exportData = history.map((item, index) => ({
                Num: item.n,
                Color: item.color,
                Type: `${item.parity}/${item.range}`,
                IsBet: item.isBet
            }));

            // Add metadata
            const fullExport = {
                exportDate: new Date().toISOString(),
                totalSpins: history.length,
                aiEnabled: aiEnabled,
                aiAccuracy: aiAccuracy,
                aiConfidence: aiConfidence,
                learningProgress: learningProgress,
                modelWeights: {
                    ensemble: ensembleWeight,
                    neural: neuralWeight,
                    markov: markovWeight
                },
                data: exportData
            };

            // Convert to JSON string
            const jsonString = JSON.stringify(fullExport, null, 2);

            // Create a blob
            const blob = new Blob([jsonString], { type: 'application/json' });

            // Create download link
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `roulette_data_${new Date().getTime()}.json`;

            // Trigger download
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

            // Show success message
            const originalText = document.querySelector('.export-btn').innerHTML;
            document.querySelector('.export-btn').innerHTML = '<i class="fas fa-check"></i> Exported!';
            setTimeout(() => {
                document.querySelector('.export-btn').innerHTML = originalText;
            }, 2000);
        }

        function importData() {
            // Create file input element
            const fileInput = document.createElement('input');
            fileInput.type = 'file';
            fileInput.accept = '.json';

            fileInput.onchange = (e) => {
                const file = e.target.files[0];
                if (!file) return;

                const reader = new FileReader();
                reader.onload = (event) => {
                    try {
                        const jsonData = JSON.parse(event.target.result);

                        // Validate the data structure
                        if (!jsonData.data || !Array.isArray(jsonData.data)) {
                            alert('Invalid JSON format. Please select a valid roulette data file.');
                            return;
                        }

                        // Import AI settings if available
                        if (jsonData.aiEnabled !== undefined) {
                            aiEnabled = jsonData.aiEnabled;
                            document.getElementById('aiToggle').checked = aiEnabled;
                            const statusText = document.getElementById('aiStatusText');
                            if (aiEnabled) {
                                statusText.textContent = 'Active';
                                statusText.classList.add('active');
                            } else {
                                statusText.textContent = 'Disabled';
                                statusText.classList.remove('active');
                            }
                        }

                        if (jsonData.aiAccuracy !== undefined) {
                            aiAccuracy = jsonData.aiAccuracy;
                            document.getElementById('accuracyMetric').textContent = aiAccuracy.toFixed(0) + '%';
                        }

                        if (jsonData.aiConfidence !== undefined) {
                            aiConfidence = jsonData.aiConfidence;
                            document.getElementById('confidenceMetric').textContent = aiConfidence.toFixed(0) + '%';
                        }

                        if (jsonData.learningProgress !== undefined) {
                            learningProgress = jsonData.learningProgress;
                            document.getElementById('learningMetric').textContent = learningProgress.toFixed(0) + '%';
                        }

                        if (jsonData.modelWeights) {
                            if (jsonData.modelWeights.ensemble !== undefined) {
                                ensembleWeight = jsonData.modelWeights.ensemble;
                                document.getElementById('ensembleWeight').style.width = (ensembleWeight * 100) + '%';
                                document.getElementById('ensemblePercent').textContent = (ensembleWeight * 100).toFixed(0) + '%';
                            }
                            if (jsonData.modelWeights.neural !== undefined) {
                                neuralWeight = jsonData.modelWeights.neural;
                                document.getElementById('neuralWeight').style.width = (neuralWeight * 100) + '%';
                                document.getElementById('neuralPercent').textContent = (neuralWeight * 100).toFixed(0) + '%';
                            }
                            if (jsonData.modelWeights.markov !== undefined) {
                                markovWeight = jsonData.modelWeights.markov;
                                document.getElementById('markovWeight').style.width = (markovWeight * 100) + '%';
                                document.getElementById('markovPercent').textContent = (markovWeight * 100).toFixed(0) + '%';
                            }
                        }

                        // Process the imported data
                        let importCount = 0;
                        jsonData.data.forEach(item => {
                            if (item.Num !== undefined && item.Num >= 0 && item.Num <= 36) {
                                addNumber(item.Num, item.IsBet || false, true); // true = skip individual UI updates
                                importCount++;
                            }
                        });

                        // Call UI update once after batch
                        updateUI(true); // true = full refresh

                        // Show success message
                        const originalText = document.querySelector('.import-btn').innerHTML;
                        document.querySelector('.import-btn').innerHTML = `<i class="fas fa-check"></i> Imported ${importCount} records!`;
                        setTimeout(() => {
                            document.querySelector('.import-btn').innerHTML = originalText;
                        }, 2000);

                    } catch (error) {
                        alert('Error parsing JSON file: ' + error.message);
                    }
                };

                reader.readAsText(file);
            };

            // Trigger file selection dialog
            fileInput.click();
        }

        function clearData() {
            if (confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
                history = [];
                round = 0;
                profit = 0;
                loss = 0;
                wins = 0;
                losses = 0;
                currentBet = +document.getElementById('baseBet').value;
                suggested = '--';
                fibonacciIndex = 0;

                // Reset predictions
                predictedDozen = '--';
                predictedColumn = '--';
                predictedParity = '--';
                predictedRange = '--';
                dozenConfidence = 0;
                columnConfidence = 0;
                parityConfidence = 0;
                rangeConfidence = 0;

                // Reset AI
                aiAccuracy = 0;
                aiConfidence = 0;
                learningProgress = 0;
                predictionHistory = [];
                initializeNeuralNetwork();
                initializeMarkovChains();

                // Clear UI
                updateUI(true);

                // Show success message
                const originalText = document.querySelector('.clear-btn').innerHTML;
                document.querySelector('.clear-btn').innerHTML = '<i class="fas fa-check"></i> Cleared!';
                setTimeout(() => {
                    document.querySelector('.clear-btn').innerHTML = originalText;
                }, 2000);
            }
        }

        // Initialize the board and AI on page load
        window.onload = function () {
            initializeBoard();
            initializeNeuralNetwork();
            initializeMarkovChains();
        };