// content.js
// Analyzes forms on the current webpage

function analyzeForms() {
    const forms = document.querySelectorAll("form");

    let results = {
        totalForms: forms.length,
        passwordForms: 0,
        externalFormActions: 0,
        reasons: []
    };

    forms.forEach(function (form) {
        const passwordField = form.querySelector('input[type="password"]');

        if (passwordField) {
            results.passwordForms++;

            const action = form.getAttribute("action");

            // Only analyze forms that have an action URL.
            if (action) {
                try {
                    const pageURL = new URL(window.location.href);
                    const actionURL = new URL(action, window.location.href);

                    if (pageURL.hostname !== actionURL.hostname) {
                        results.externalFormActions++;

                        results.reasons.push(
                            "Password form submits to a different domain: " +
                            actionURL.hostname
                        );
                    }
                } catch (error) {
                    console.log("Could not analyze form action.");
                }
            }
        }
    });

    return results;
}

// Listen for a request from the extension popup.
chrome.runtime.onMessage.addListener(function (request, sender, sendResponse) {
    if (request.action === "analyzePage") {
        sendResponse(analyzeForms());
    }
});
