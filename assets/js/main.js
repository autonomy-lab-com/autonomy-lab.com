/*
	ZeroFour by HTML5 UP
	html5up.net | @ajlkn
	Free for personal and commercial use under the CCA 3.0 license (html5up.net/license)
*/

(function($) {

	var	$window = $(window),
		$body = $('body');

	// Breakpoints.
		breakpoints({
			xlarge:  [ '1281px',  '1680px' ],
			large:   [ '981px',   '1280px' ],
			medium:  [ '737px',   '980px'  ],
			small:   [ null,      '736px'  ]
		});

	// Play initial animations on page load.
		$window.on('load', function() {
			window.setTimeout(function() {
				$body.removeClass('is-preload');
			}, 100);
		});

	// Dropdowns.
		$('#nav > ul').dropotron({
			offsetY: -22,
			mode: 'fade',
			noOpenerFade: true,
			speed: 300,
			detach: false
		});

	// Nav.

		// Title Bar.
			$(
				'<div id="titleBar">' +
					'<a href="#navPanel" class="toggle"></a>' +
					'<span class="title">' + $('#logo').html() + '</span>' +
				'</div>'
			)
				.appendTo($body);

		// Panel.
			$(
				'<div id="navPanel">' +
					'<nav>' +
						$('#nav').navList() +
					'</nav>' +
				'</div>'
			)
				.appendTo($body)
				.panel({
					delay: 500,
					hideOnClick: true,
					hideOnSwipe: true,
					resetScroll: true,
					resetForms: true,
					side: 'left',
					target: $body,
					visibleClass: 'navPanel-visible'
				});

})(jQuery);

// document.querySelector('form').addEventListener('submit', function (e) {
//     const humanCheck = document.getElementById('human-check').value.trim();
//     if (humanCheck !== '5') {
//         e.preventDefault(); // Prevent form submission
//         alert('Incorrect answer to the anti-bot question.');
//     }
// });

document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('contact-form');
    const statusMessage = document.getElementById('status-message');

    form.addEventListener('submit', function (e) {
        e.preventDefault(); // Prevent the default form submission

        // Validate anti-bot question
        const humanCheckInput = document.getElementById('humanCheck');
        if (humanCheckInput.value.trim() !== '5') {
            statusMessage.innerText = "Incorrect answer to the anti-bot question..";
            statusMessage.style.color = "red";
            return;
        }

        // Collect form data
        const formData = new FormData(form);

        // Convert to JSON
        const jsonData = {};
        formData.forEach((value, key) => {
            jsonData[key] = value;
        });

        // Send POST request
        fetch(form.action, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(jsonData),
        })
            .then(response => {
                if (response.ok) {
                    return response.json();
                } else {
                    throw new Error("Failed to submit the form.");
                }
            })
            .then(data => {
                // Update the page after successful submission
                form.reset(); // Reset the form
                statusMessage.innerText = "Thank you for contacting us! We'll get back to you soon.";
                statusMessage.style.color = "green";
            })
            .catch(error => {
                // Handle errors
                statusMessage.innerText = "An error occurred while submitting the form. Please try again later.";
                statusMessage.style.color = "red";
                console.error("Error:", error);
            });
    });
});