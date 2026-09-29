document.addEventListener("DOMContentLoaded", function () {

    const urlElement = document.getElementById("url");
    const riskElement = document.getElementById("risk");

    chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {

        const currentURL = tabs[0].url;

        urlElement.textContent = currentURL;

        let score = 0;
        let reasons = [];
        

        if (currentURL.length > 75) {
            score += 10;
            reasons.push("URL is unusually long");
        }

        if (currentURL.includes("@")) {
            score += 25;
            reasons.push("URL contains an @ symbol");
        }

        try {
            const parsedURL = new URL(currentURL);
            const hostname = parsedURL.hostname;

            const ipAddressPattern = /^(\d{1,3}\.){3}\d{1,3}$/;

            if (ipAddressPattern.test(hostname)){
                score +=30; 
                reasons.push("URL uses an IP address instead of a domain name");
            }

            const domainParts = hostname.split(".");

            if (domainParts.length > 4) {
                score += 15; 
                reasons.push("URL contains an unusual number of subdomains");
            }

        } catch (error) {
            reasons.push("URL could not be properly analyzed");
        }
        
        const specialCharacters = (currentURL.match(/[-_%=]/g) || []).length;

        if (specialCharacters >= 5) {
            score += 5;
            reasons.push("URL contains an unusual number of special characters");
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