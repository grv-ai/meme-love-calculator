const calculateBtn = document.getElementById("calculateBtn");
const resultDiv = document.getElementById("result");
const loadingDiv = document.getElementById("loading");

calculateBtn.addEventListener("click", () => {
    const name1 = document.getElementById("name1").value.trim();
    const name2 = document.getElementById("name2").value.trim();

    if (name1 === "" || name2 === "") {
        alert("Please enter both names!");
        return;
    }

    loadingDiv.style.display = "block";
    resultDiv.innerHTML = "";

    setTimeout(() => {
        const lovePercent = Math.floor(Math.random() * 101);
        let message = "";

        if (lovePercent > 80) {
            message = "🔥 Perfect match! Shaadi pakki 😂";
        } else if (lovePercent > 50) {
            message = "🙂 Thik-thak hai, try kar sakte ho";
        } else {
            message = "💔 Bhai rehne do, memes hi better hai";
        }

        resultDiv.innerHTML = `
            <strong>${name1} ❤️ ${name2}</strong><br>
            Love Score: <b>${lovePercent}%</b><br>
            ${message}
        `;

        loadingDiv.style.display = "none";
    }, 1000);
});
