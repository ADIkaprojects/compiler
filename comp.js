    const codeEditor = document.getElementById('codeEditor');
    const langSelect = document.getElementById('langSelect');
    const compileBtn = document.getElementById('compileBtn');
    const outputConsole = document.getElementById('outputConsole');
    const errorMsg = document.getElementById('errorMsg');
    let pollInterval = null;

    compileBtn.onclick = function() {
      errorMsg.textContent = '';
      outputConsole.textContent = 'Compiling...';
      const code = codeEditor.value;
      const langId = langSelect.value;
      if (!code.trim()) {
        errorMsg.textContent = 'Please enter some code.';
        outputConsole.textContent = '';
        return;
      }
      fetch('https://codequotient.com/api/executeCode', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, langId })
      })
      .then(res => res.json())
      .then(data => {
        if (data.error) {
          errorMsg.textContent = data.error;
          outputConsole.textContent = '';
        } else if (data.codeId) {
          pollForResult(data.codeId);
        } else {
          errorMsg.textContent = 'Unknown error.';
          outputConsole.textContent = '';
        }
      })
      .catch(err => {
        errorMsg.textContent = 'Network error.';
        outputConsole.textContent = '';
      });
    };

    function pollForResult(codeId) {
      if (pollInterval) clearInterval(pollInterval);
      pollInterval = setInterval(() => {
        fetch('https://codequotient.com/api/codeResult/' + codeId)
          .then(res => res.json())
          .then(data => {
            if (data.data && Object.keys(data.data).length > 0) {
              clearInterval(pollInterval);
              if (data.data.output && data.data.output.trim()) {
                outputConsole.textContent = data.data.output;
                errorMsg.textContent = '';
              } else if (data.data.errors && data.data.errors.trim()) {
                outputConsole.textContent = data.data.errors;
                errorMsg.textContent = '';
              } else {
                outputConsole.textContent = 'No output.';
                errorMsg.textContent = '';
              }
            }
          })
          .catch(err => {
            clearInterval(pollInterval);
            errorMsg.textContent = 'Error fetching result.';
            outputConsole.textContent = '';
          });
      }, 1200);
    }