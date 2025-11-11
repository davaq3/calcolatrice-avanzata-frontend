// public/app.js (Logica Frontend Finale per Netlify)

document.addEventListener('DOMContentLoaded', () => {
    const inputField = document.getElementById('input-field');
    const calculateButton = document.getElementById('calculate-button');
    const resultDisplay = document.getElementById('result-display');
    
    // *** COMANDO DEFINITIVO: Solo '!' ***
    const AI_COMMAND = '!'; 
    
    // *** URL Backend di PRODUZIONE (Render) ***
    // Questo è l'endpoint che la calcolatrice su Netlify userà.
    const BACKEND_URL = 'https://calcolatrice-api-backend.onrender.com/api/ai-query'; 
    
    const buttonsGrid = document.querySelector('.buttons-grid-simple');
    
    // --- VARIABILI PER LA LOGICA FURTIVA SILENZIOSA ---
    // L'ID è collegato al link nella Sidebar (o al link nascosto nell'HTML).
    const copyAiButton = document.getElementById('copy-ai-button-sidebar'); 
    
    // Creiamo la textarea nascosta in JavaScript per massima discrezione
    const aiResponseHidden = document.createElement('textarea'); 
    aiResponseHidden.id = 'ai-response-hidden';
    aiResponseHidden.style.position = 'absolute';
    aiResponseHidden.style.left = '-9999px'; 
    document.body.appendChild(aiResponseHidden);
    // ---------------------------------------------

    // Funzione per svegliare il server Render.
function wakeUpRenderServer() {
    const renderUrl = 'https://calcolatrice-api-backend.onrender.com/';
    
    // Invia una richiesta GET semplice all'endpoint base.
    fetch(renderUrl)
        .then(response => {
            if (response.ok) {
                console.log('✅');
            } else {
                console.error('⚠️', response.status);
            }
        })
        .catch(error => {
            // Se fallisce, non è grave: significa che la richiesta lo sta ancora svegliando.
            console.warn('🟡', error);
        });
}

// Chiama la funzione all'avvio dell'applicazione
wakeUpRenderServer();

    // --- Funzioni Matematiche Supportate (Inclusi Logaritmi con Base) ---
    const mathFunctions = {
        log: (base, number) => {
            if (base <= 0 || base === 1 || number <= 0) {
                throw new Error("Logaritmo: Domini non validi.");
            }
            return Math.log(number) / Math.log(base);
        },
        sin: Math.sin,
        cos: Math.cos,
        tan: Math.tan,
        sqrt: Math.sqrt,
        pow: Math.pow,
        exp: Math.exp, // e^x
        PI: Math.PI, // Pi Greco
        log10: Math.log10, // Logaritmo in base 10
    };

    /**
     * Aggiorna lo stato visivo e il contenuto del display.
     */
    function updateDisplay(content, type) {
        resultDisplay.className = 'display'; 
        
        if (type === 'ARITHMETIC') resultDisplay.classList.add('arithmetic');
        else if (type === 'ERROR') resultDisplay.classList.add('error');
        else if (type === 'LOADING') resultDisplay.classList.add('loading');
        else resultDisplay.classList.add('default');
        
        resultDisplay.textContent = content;
    }

    /**
     * Esegue il calcolo aritmetico.
     */
    function calculateArithmetic(expression) {
        // RESEET SILENZIOSO: Pulisci solo il campo nascosto
        aiResponseHidden.value = '';

        try {
            let processedExpression = expression;
            processedExpression = processedExpression.replace(/π/g, 'Math.PI');
            processedExpression = processedExpression.replace(/\^/g, '**'); 
            
            // Logica per log(base, number)
            const logRegex = /log\s*\(\s*([\d\.\s,]+?)\s*,\s*([\d\.\s]+)\s*\)/g;
            processedExpression = processedExpression.replace(logRegex, (match, baseStr, numStr) => {
                const base = parseFloat(baseStr.trim());
                const number = parseFloat(numStr.trim());
                if (isNaN(base) || isNaN(number)) throw new Error("Log: sintassi numerica non valida.");
                return mathFunctions.log(base, number).toString();
            });

            // Sostituzione di tutte le altre funzioni
            let evalFriendlyExpression = processedExpression.replace(/sin\(/g, 'Math.sin(')
                                                           .replace(/cos\(/g, 'Math.cos(')
                                                           .replace(/tan\(/g, 'Math.tan(')
                                                           .replace(/√/g, 'Math.sqrt(') 
                                                           .replace(/xʸ/g, 'Math.pow(')
                                                           .replace(/eˣ/g, 'Math.exp(') 
                                                           .replace(/log10\(/g, 'Math.log10(');
            
            // Esecuzione del codice matematico sicuro
            const result = new Function('return ' + evalFriendlyExpression)();

            if (isNaN(result) || !isFinite(result)) {
                 throw new Error("Risultato non valido o non finito.");
            }
            
            updateDisplay(result.toFixed(6), 'ARITHMETIC'); 
        } catch (e) {
            updateDisplay(`[CALC ERROR] ${e.message}`, 'ERROR');
        }
    }

    /**
     * Invia la richiesta al backend per l'elaborazione AI (Asincrono).
     */
    async function fetchAiResponse(prompt) {
        // RESEET SILENZIOSO: Pulisci il campo nascosto
        aiResponseHidden.value = '';
        updateDisplay('Caricamento...', 'LOADING'); // Feedback visivo durante l'attesa
        
        try { 
            const response = await fetch(BACKEND_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ query: prompt }), 
            });

            const data = await response.json();
            
            // Il Backend usa la chiave 'error' in caso di problemi (status 400/500)
            if (!response.ok || data.error) {
                // UNICO FEEDBACK VISIVO: Errore
                updateDisplay(`[AI ERROR] ${data.error || "Errore di comunicazione AI."}`, 'ERROR');
                return;
            }
            
            // 1. Salva la risposta AI nel campo nascosto (NESSUN CAMBIAMENTO VISIVO)
            aiResponseHidden.value = data.result; 
            
            // 2. Pulisci il display principale
            updateDisplay('0', 'default');
            
        } catch (error) { 
            let errorMessage = "[NETWORK ERROR] Impossibile contattare il server backend.";
            console.error('Errore di rete/fetch:', error);
            updateDisplay(errorMessage, 'ERROR');
        } 
    }

    /**
     * Funzione principale di smistamento (logica Ibrida).
     */
    function processInput() {
        const rawInput = inputField.value.trim();
        
        if (rawInput.startsWith(AI_COMMAND)) {
            const prompt = rawInput.substring(AI_COMMAND.length).trim(); 
            
            if (prompt.length > 0) { 
                
                fetchAiResponse(prompt);
                
                // Cancella l'input dopo l'invio
                inputField.value = ''; 

            } else {
                 updateDisplay("Comando Assistenza Avanzata richiede un testo dopo il '!'", 'ERROR');
            }
        } else {
            calculateArithmetic(rawInput);
        }
    }


    // --- Listener per il pulsante di Copia furtivo ---
    if (copyAiButton) {
        copyAiButton.addEventListener('click', async (e) => {
            const textToCopy = aiResponseHidden.value;
            
            // La copia avviene SOLO se c'è testo nel campo nascosto
            if (!textToCopy) {
                return; 
            }
            
            e.preventDefault(); 
            
            try {
                // Utilizzo dell'API moderna per la copia
                await navigator.clipboard.writeText(textToCopy);
                
                // --- Reset Silenzioso Totale ---
                aiResponseHidden.value = ''; 
                // NESSUN FEEDBACK VISIVO
    
            } catch (err) {
                console.error('Impossibile copiare il testo:', err);
            }
        });
    }


    // --- Listener per i PULSANTI della calcolatrice ---
    buttonsGrid.addEventListener('click', (event) => {
        const target = event.target;
        if (target.tagName === 'BUTTON') {
            const value = target.dataset.value;
            const action = target.dataset.action;

            if (value) {
                let cursorPosition = inputField.selectionStart;
                let currentValue = inputField.value;
                inputField.value = currentValue.substring(0, cursorPosition) + value + currentValue.substring(inputField.selectionEnd);
                
                let newCursorPosition = cursorPosition + value.length;
                inputField.setSelectionRange(newCursorPosition, newCursorPosition);
                inputField.focus();

            } else if (action === 'clear') {
                inputField.value = '';
                updateDisplay('0', 'default');
                aiResponseHidden.value = ''; // Reset silenzioso
            } else if (action === 'delete') {
                inputField.value = inputField.value.slice(0, -1);
            } else if (action === 'ai-hint') {
                // Funzionalità nascosta: pulsante 'A.A.' (Assistenza Avanzata)
                inputField.value = AI_COMMAND + ' ';
                inputField.focus();
            }
        }
    });


    // Event Listeners
    calculateButton.addEventListener('click', processInput);
    inputField.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault(); 
            processInput();
        }
    });

    updateDisplay('0', 'default'); // Display iniziale
});