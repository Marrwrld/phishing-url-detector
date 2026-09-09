document.addEventListener("DOMContentLoaded", function () {

    const urlElement = document.getElementById("url");
    const riskElement = document.getElementById("risk");

    chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {

        const currentURL = tabs[0].url;

        urlElement.textContent = currentURL;

        let score = 0;
        let reasons = [];

        if (currentURL.length > 75) {
            score += 20;
            reasons.push("URL is unusually long");
        }

        if (currentURL.includes("@")) {
            score += 25;
            reasons.push("URL contains an @ symbol");
        }

        const suspiciousWords = [
            "login",
            "verify",
            "secure",
            "account",
            "update"
        ];

        suspiciousWords.forEach(function (word) {
            if (currentURL.toLowerCase().includes(word)) {
                score += 10;
                reasons.push("Contains suspicious word: " + word);
            }
        });

        let riskLevel = "LOW RISK";

        if (score >= 50) {
            riskLevel = "HIGH RISK";
        } else if (score >= 20) {
            riskLevel = "MEDIUM RISK";
        }

        let result = riskLevel + " - Score: " + score + "/100";

        if (reasons.length > 0) {
            result += "\n\nReasons:\n" + reasons.join("\n");
        } else {
            result += "\n\nNo suspicious URL characteristics detected.";
        }

        riskElement.textContent = result;
    });
});