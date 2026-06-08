(function(){
	const pwd = document.getElementById('password');
	const meterBar = document.getElementById('meterBar');
	const resultLabel = document.getElementById('result');
	const tipsList = document.getElementById('tips');
	const entropyLabel = document.getElementById('entropy');
	const toggle = document.getElementById('toggleVisibility');
	const genBtn = document.getElementById('generate');
	const copyBtn = document.getElementById('copyBtn');
	const useSymbols = document.getElementById('useSymbols');
	const useNumbers = document.getElementById('useNumbers');

	function charsetSize(s){
		let size=0;
		if(/[a-z]/.test(s)) size+=26;
		if(/[A-Z]/.test(s)) size+=26;
		if(/[0-9]/.test(s)) size+=10;
		if(/[^A-Za-z0-9]/.test(s)) size+=32; // rough symbol count
		return size||1;
	}

	function entropyBits(password){
		const cs = charsetSize(password);
		return password.length * Math.log2(cs || 1);
	}

	function scorePassword(p){
		const length = p.length;
		const hasLower = /[a-z]/.test(p);
		const hasUpper = /[A-Z]/.test(p);
		const hasNumber = /[0-9]/.test(p);
		const hasSymbol = /[^A-Za-z0-9]/.test(p);
		let score=0;
		if(length>=8) score+=1;
		if(length>=12) score+=1;
		if(hasLower) score+=1;
		if(hasUpper) score+=1;
		if(hasNumber) score+=1;
		if(hasSymbol) score+=1;
		return {score,hasLower,hasUpper,hasNumber,hasSymbol,length};
	}

	function strengthLabel(bits){
		if(bits<28) return {label:'Very Weak',percent:15,color:'#ff6b6b'};
		if(bits<36) return {label:'Weak',percent:35,color:'#ff9f43'};
		if(bits<60) return {label:'Moderate',percent:60,color:'#ffd166'};
		if(bits<80) return {label:'Strong',percent:80,color:'#5b6cff'};
		return {label:'Very Strong',percent:100,color:'#28c76f'};
	}

	function updateUI(){
		const value = pwd.value || '';
		const bits = Math.round(entropyBits(value));
		const info = strengthLabel(bits);
		meterBar.style.width = info.percent + '%';
		meterBar.style.background = info.color;
		resultLabel.innerText = `Strength: ${info.label}`;
		entropyLabel.innerText = value ? `Entropy: ${bits} bits` : '';

		// Tips
		tipsList.innerHTML = '';
		if(!value){
			const li = document.createElement('li');
			li.innerText = 'Start typing a password to see feedback.';
			tipsList.appendChild(li);
			return;
		}

		const {hasLower,hasUpper,hasNumber,hasSymbol,length} = scorePassword(value);
		if(length < 12){
			const li = document.createElement('li');
			li.innerText = 'Use 12 or more characters.';
			tipsList.appendChild(li);
		}
		if(!hasUpper){
			const li = document.createElement('li'); li.innerText = 'Add uppercase letters.'; tipsList.appendChild(li);
		}
		if(!hasLower){
			const li = document.createElement('li'); li.innerText = 'Add lowercase letters.'; tipsList.appendChild(li);
		}
		if(!hasNumber){
			const li = document.createElement('li'); li.innerText = 'Include numbers (0-9).'; tipsList.appendChild(li);
		}
		if(!hasSymbol){
			const li = document.createElement('li'); li.innerText = 'Include symbols like !@#$%.'; tipsList.appendChild(li);
		}
		if(bits >= 60){
			const li = document.createElement('li'); li.innerText = 'This is a strong password. Consider using a password manager.'; tipsList.appendChild(li);
		}
	}

	function generatePassword(length=16, opts={symbols:true,numbers:true}){
		const lowers = 'abcdefghijklmnopqrstuvwxyz';
		const uppers = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
		const numbers = '0123456789';
		const symbols = '!@#$%^&*()-_=+[]{};:,.<>?`~';
		let charset = lowers + uppers;
		if(opts.numbers) charset += numbers;
		if(opts.symbols) charset += symbols;
		let out = '';
		const cryptoObj = window.crypto || window.msCrypto;
		const random = new Uint32Array(length);
		cryptoObj.getRandomValues(random);
		for(let i=0;i<length;i++){
			out += charset[random[i] % charset.length];
		}
		return out;
	}

	// Events
	pwd.addEventListener('input', updateUI);
	toggle.addEventListener('click', ()=>{
		const isHidden = pwd.type === 'password';
		pwd.type = isHidden ? 'text' : 'password';
		toggle.innerText = isHidden ? 'Hide' : 'Show';
		toggle.setAttribute('aria-pressed', String(!isHidden));
	});

	genBtn.addEventListener('click', ()=>{
		const useSym = useSymbols.checked;
		const useNum = useNumbers.checked;
		const generated = generatePassword(16,{symbols:useSym,numbers:useNum});
		pwd.value = generated;
		updateUI();
		pwd.focus();
	});

	copyBtn.addEventListener('click', async ()=>{
		const val = pwd.value || '';
		if(!val) return navigator.clipboard.writeText('');
		try{ await navigator.clipboard.writeText(val); copyBtn.innerText='Copied'; setTimeout(()=>copyBtn.innerText='Copy',1200);}catch(e){ alert('Copy failed.'); }
	});

	// Initial
	updateUI();
})();