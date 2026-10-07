document.addEventListener("DOMContentLoaded", function () {
    const urlElement = document.getElementById("url");
    const riskElement = document.getElementById("risk");

    chrome.tabs.query(
        { active: true, currentWindow: true },
        function (tabs) {

            const currentURL = tabs[0].url;

            urlElement.textContent = currentURL;

            let score = 0;
            let reasons = [];

            // -----------------------------------
            // URL ANALYSIS
            // -----------------------------------

            // Check for unusually long URLs
            if (currentURL.length > 75) {
                score += 10;
                reasons.push("URL is unusually long (+10)");
            }

            // Check for @ symbol
            if (currentURL.includes("@")) {
                score += 25;
                reasons.push("URL contains an @ symbol (+25)");
            }

            // Analyze hostname
            try {
                const parsedURL = new URL(currentURL);
                const hostname = parsedURL.hostname;

                // Check if hostname is an IP address
                const ipAddressPattern = /^(\d{1,3}\.){3}\d{1,3}$/;

                if (ipAddressPattern.test(hostname)) {
                    score += 30;
                    reasons.push(
                        "URL uses an IP address instead of a domain name (+30)"
                    );
                }

                // Check for unusual number of subdomains
                const domainParts = hostname.split(".");

                if (domainParts.length > 4) {
                    score += 15;
                    reasons.push(
                        "URL contains an unusual number of subdomains (+15)"
                    );
                }

            } catch (error) {
                reasons.push("URL could not be properly analyzed");
            }

            // Check for excessive special characters
            const specialCharacters =
                (currentURL.match(/[-_%=]/g) || []).length;

            if (specialCharacters >= 5) {
                score += 5;
                reasons.push(
                    "URL contains an unusual number of special characters (+5)"
                );
            }

            // Check for suspicious words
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
                    reasons.push(
                        "Contains suspicious word: " + word + " (+10)"
                    );
                }
            });

            // -----------------------------------
            // PAGE / DOM ANALYSIS
            // -----------------------------------

            chrome.tabs.sendMessage(
                tabs[0].id,
                { action: "analyzePage" },
                function (pageAnalysis) {

                    if (chrome.runtime.lastError) {
                        console.log(
                            "Page analysis unavailable:",
                            chrome.runtime.lastError.message
                        );

                        // Still display URL results if DOM analysis
                        // is unavailable.
                        displayResults();
                        return;
                    }

                    console.log("Page Analysis:", pageAnalysis);

                    if (pageAnalysis) {

                        // Check for password forms that submit
                        // to another hostname.
                        if (pageAnalysis.externalFormActions > 0) {

                            score += 30;

                            pageAnalysis.reasons.forEach(
                                function (reason) {
                                    reasons.push(reason + " (+30)");
                                }
                            );
                        }
                    }

                    displayResults();
                }
            );

            // -----------------------------------
            // DISPLAY FINAL RESULTS
            // -----------------------------------

            function displayResults() {

                // Keep score between 0 and 100
                score = Math.min(score, 100);

                let riskLevel = "LOW RISK";

                if (score >= 50) {
                    riskLevel = "HIGH RISK";
                } else if (score >= 20) {
                    riskLevel = "MEDIUM RISK";
                }

                let result =
                    riskLevel +
                    " - Score: " +
                    score +
                    "/100";

                if (reasons.length > 0) {

                    result +=
                        "\n\nReasons:\n" +
                        reasons.join("\n");

                } else {

                    result +=
                        "\n\nNo suspicious URL or webpage characteristics detected.";
                }

                riskElement.textContent = result;
            }
        }
    );
});