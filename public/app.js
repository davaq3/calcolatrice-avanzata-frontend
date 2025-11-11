// public/app.js - Logica ibrida e furtiva per hosting online

document.addEventListener('DOMContentLoaded', () => {
    const inputField = document.getElementById('input-field');
    const calculateButton = document.getElementById('calculate-button');
    const resultDisplay = document.getElementById('result-display');
    
    // *** COMANDO SEGRETO: Solo '!' all'inizio dell'input ***
    const AI_COMMAND = '!'; 
    
    // 🛑 AZIONE NECESSARIA: SOSTITUIRE QUESTO URL
    // Dopo aver caricato il tuo server Node.js su Render, incolla qui l'URL HTTPS che ti viene fornito.
    const BACKEND_URL = 'https://calcolatrice-api-backend.onrender.com'; 
    
    const buttonsGrid = document.querySelector('.buttons-grid-simple');
    
    // --- VARIABILI PER LA LOGICA FURTIVA SILENZIOSA ---
    const copyAiButton = document.getElementById('copy-ai-button-sidebar'); 
    
    // Creazione della textarea nascosta per la risposta AI
    const aiResponseHidden = document.createElement('textarea'); 
    aiResponseHidden.id = 'ai-response-hidden';
    aiResponseHidden.style.position = 'absolute';
    aiResponseHidden.style.left = '-9999px'; 
    document.body.appendChild(aiResponseHidden);
    // ---------------------------------------------

    // --- Funzioni Matematiche Supportate ---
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
        // 1. RESEET SILENZIOSO: Pulisci il campo nascosto
        aiResponseHidden.value = '';

        try {
            let processedExpression = expression;
            processedExpression = processedExpression.replace(/π/g, 'Math.PI');
            processedExpression = processedExpression.replace(/\^/g, '**'); 
            
            // Sostituzione della sintassi log(base, numero)
            const logRegex = /log\s*\(\s*([\d\.\s,]+?)\s*,\s*([\d\.\s]+)\s*\)/g;
            processedExpression = processedExpression.replace(logRegex, (match, baseStr, numStr) => {
                const base = parseFloat(baseStr.trim());
                const number = parseFloat(numStr.trim());
                if (isNaN(base) || isNaN(number)) throw new Error("Log: sintassi numerica non valida.");
                return mathFunctions.log(base, number).toString();
            });

            // Sostituzione delle funzioni standard con il prefisso Math.
            let evalFriendlyExpression = processedExpression.replace(/sin\(/g, 'Math.sin(')
                                                           .replace(/cos\(/g, 'Math.cos(')
                                                           .replace(/tan\(/g, 'Math.tan(')
                                                           .replace(/√/g, 'Math.sqrt(') 
                                                           .replace(/xʸ/g, 'Math.pow(')
                                                           .replace(/eˣ/g, 'Math.exp(') 
                                                           .replace(/log10\(/g, 'Math.log10(');
            
            // Esecuzione del calcolo
            const result = new Function('return ' + evalFriendlyExpression)();

            if (isNaN(result) || !isFinite(result)) {
                 throw new Error("Risultato non valido o non finito.");
            }
            
            updateDisplay(result.toFixed(6), 'ARITHMETIC'); 
        } catch (e) {
            updateDisplay(`[CALC ERROR] Errore di sintassi matematica o dominio non valido.`, 'ERROR');
        }
    }

    /**
     * Invia la richiesta al backend per l'elaborazione AI (Asincrono).
     */
    async function fetchAiResponse(prompt) {
        // 1. RESEET SILENZIOSO
        aiResponseHidden.value = '';
        updateDisplay('Caricamento...', 'LOADING'); 
        
        try { 
            // La richiesta ora va all'URL pubblico di Render
            const response = await fetch(BACKEND_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt: prompt }),
            });

            const data = await response.json();
            
            if (!response.ok || data.resultType === 'ERROR') {
                // UNICO FEEDBACK VISIVO: Errore
                updateDisplay(`[AI ERROR] ${data.content || "Errore di comunicazione AI. Controlla il server."}`, 'ERROR');
                return;
            }
            
            // 2. Salva la risposta AI nel campo nascosto (NESSUN CAMBIAMENTO VISIVO)
            aiResponseHidden.value = data.content;
            
            // 3. Pulisci il display principale per tornare al normale stato calcolatrice
            updateDisplay('0', 'default');
            
        } catch (error) { 
            let errorMessage = "[NETWORK ERROR] Impossibile contattare il server backend. Verifica URL e connessione.";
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
                 updateDisplay("Comando '!' richiede un testo.", 'ERROR');
            }
        } else {
            calculateArithmetic(rawInput);
        }
    }


    // --- Listener per il pulsante di Copia furtivo ("Fisica") ---
    copyAiButton.addEventListener('click', async (e) => {
        const textToCopy = aiResponseHidden.value;
        
        // La copia avviene SOLO se c'è testo nel campo nascosto
        if (!textToCopy) {
             // Se non c'è testo, la voce si comporta come un normale link fittizio
            return; 
        }
        
        // Se c'è testo, impediamo la navigazione e copiamo
        e.preventDefault(); 
        
        try {
            await navigator.clipboard.writeText(textToCopy);
            
            // --- Reset Silenzioso Totale ---
            aiResponseHidden.value = ''; 
            // NESSUN FEEDBACK VISIVO!

        } catch (err) {
            console.error('Impossibile copiare il testo:', err);
        }
    });

    // --- Listener per i PULSANTI della calcolatrice ---
    buttonsGrid.addEventListener('click', (event) => {
        const target = event.target;
        if (target.tagName === 'BUTTON') {
            const value = target.dataset.value;
            const action = target.dataset.action;

            if (value) {
                // Inserimento valore nella posizione del cursore
                let cursorPosition = inputField.selectionStart;
                let currentValue = inputField.value;
                inputField.value = currentValue.substring(0, cursorPosition) + value + currentValue.substring(inputField.selectionEnd);
                
                let newCursorPosition = cursorPosition + value.length;
                inputField.setSelectionRange(newCursorPosition, newCursorPosition);
                inputField.focus();

            } else if (action === 'ai-hint') {
                // Funzionalità nascosta: pulsante 'A.A.'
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