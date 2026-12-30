(() => {
    // Paste your Apps Script web app URL (ends in /exec) between the quotes.
    const ENDPOINT = 'https://script.google.com/macros/s/AKfycbxbFLJkvxCq1S7WTNGV_eYSmaYjZoNkXamdxNYLoAPffSqAXEDOx7tU06_JFsSRxZLR/exec';

    const YES = 'Yes, absolutely 🤎',
        NO = 'No, please keep my events private';
    const q = (key, label, type = 'text', o = {}) => ({
        key,
        label,
        type,
        req: true,
        ...o
    });
    const note = text => ({
            note: text
        }),
        head = text => ({
            head: text
        });
    const STEPS = [
        ['Client information', [
            note('Please complete the details below to book our photo booth services for your event. This information helps us prepare and confirm your booking.'),
            q('name', 'Full name', 'text', {
                auto: 'name'
            }),
            q('email', 'Email address', 'email', {
                auto: 'email'
            }),
            q('phone', 'Phone number', 'tel', {
                auto: 'tel',
                hint: 'Australian number, e.g. 0412 345 678 or +61 412 345 678'
            }),
            q('contact', 'Best contact method', 'radio', {
                req: false,
                opts: ['Email', 'Phone', 'Text Message']
            })
        ]],
        ['Event details', [
            note('Please tell us about your event so we can prepare and make sure everything runs smoothly.\n\nTravel within 25 km of Adelaide CBD is included. Additional travel fees apply beyond 25 km:\n26–30 km: $40\n31–40 km: $60\n41–50 km: $80\nBeyond 50 km, please contact us for a travel quote.'),
            q('eventType', 'Event type', 'radio', {
                opts: ['Wedding', 'Birthday', 'Corporate Event', 'Anniversary', 'Other']
            }),
            q('eventOther', 'Please tell us the event type', 'text', {
                show: ['eventType', 'Other']
            }),
            q('guests', 'Approximately how many guests will be attending?', 'radio', {
                opts: ['Under 30', '30–50', '51–100', '101–150', '150+']
            }),
            q('celebrant', 'Name of person celebrating / company name'),
            q('date', 'Event date', 'date'),
            q('eventVenue', 'Event venue address', 'text'),
            q('venue',  'Event venue: Please tick every box to confirm you will provide each item', 'checkbox', {
                all: true,
                req: true,
                hint: "Our standard setup takes approximately 1.5 hours before your service start time. Please ensure our team can access the venue during this time for setup and testing. We also kindly request access to a designated parking space and Wi-Fi at the venue. Please confirm that the following venue arrangements will be provided for our team:",
                opts: ['Venue access at least 1.5 hours before service start time', 'Designated parking space for our team', 'access to venue Wi-Fi for setup and testing']
            }),
            q('location', 'Where will the photobooth be set up?', 'radio', {
                opts: ['Indoor', 'Outdoor', 'Not Sure Yet'],
                hint: 'For outdoor bookings, you must provide a covered, sheltered area that protects the equipment from direct sunlight, rain, wind and dust. The area must be flat and stable, with a power outlet nearby.\nFlipBooth may refuse or relocate the setup if weather or venue conditions are unsuitable or risk damaging the equipment. An alternative indoor location must be provided where necessary.'
            }),
            q('start', 'Service start time', 'time'),
            q('end', 'Service end time', 'time')
        ]],
        ['Early setup and waiting time', [
            note('Standard setup is included in your package. This section is for clients who need the photobooth fully set up significantly earlier than the service time, which may mean additional onsite waiting.\n\nAdditional waiting time is $50 per hour (minimum $50). Any fee will be confirmed with you before it is added to your booking.\n\nIf you are unsure of the venue’s requirements, select “Not sure yet” and confirm with us later.\n\nExample: if your service is 7:00–9:00 PM but the venue needs the booth ready by 6:00 PM, a $50 waiting time fee may apply.'),
            q('early', 'Would you like the photobooth set up earlier than your scheduled service time?', 'radio', {
                opts: ['Yes, we require early setup', 'No, standard setup is fine', 'Not sure yet']
            }),
            q('readyBy', 'What time would you like the photobooth to be fully set up?', 'time', {
                show: ['early', 'Yes, we require early setup']
            }),
            q('access', 'Additional setup or venue access instructions', 'textarea', {
                req: false,
                show: ['early', 'Yes, we require early setup']
            })
        ]],
        ['Your package', [
            note('Please select the package you’d like to book. Details and inclusions are outlined in our package guide.'),
            q('package', 'Which package are you booking?', 'radio', {
                opts: ['The Essentials', 'The Classics', 'The Signature']
            }),
            q('addons', 'Choose your add-ons', 'checkbox', {
                req: false,
                opts: ['Extra Hour: $130', 'Customised Print Layout Design: $40', 'USB Flashdrive with Digital Images: $50', 'Customised Guestbook: $60', 'Extra 2 Copies per Session (2x6): $20/hour', 'Premium Backdrop: $80', 'Booth Welcome Screen and Touchscreen: $50', 'Photo Keychain Souvenir: $200/100 pcs', 'FlipBooth Telephone: $299']
            }),
            head('Public holiday surcharge'),
            q('holiday', 'Does your event date fall on a South Australian public holiday?', 'radio', {
                hint: 'A $100 surcharge applies to bookings on designated public holidays.',
                opts: ['Yes, my event falls on a public holiday, and I acknowledge the additional $100 surcharge.', 'No, my event does not fall on a public holiday.']
            }),
            head('Services provided'),
            note('The Provider agrees to deliver the photo booth services outlined in the selected package, including professional setup and pack-down. All equipment and service will be provided to a high professional standard suitable for the event.'),
            q('notes', 'Additional requests or notes', 'textarea', {
                req: false
            })
        ]],
        ['Payment terms and responsibilities', [
            note('Please read and acknowledge the following booking and payment requirements.\n\nBooking deposit: A 25% deposit of the total booking fee is required to secure your booking. Bookings are confirmed only once the deposit has been received. Submitting the booking form does not automatically secure your event date.\n\nRemaining balance: The remaining 75% must be paid at least 7 days before the event date. For bookings made within 7 days of the event, full payment is required upfront to secure the booking.\n\nAdditional services and personalised items: Any services, extra hours or add-ons requested after the initial booking must be paid for before the event. Costs for customised or personalised items must be paid in full before they are ordered, produced or prepared.\n\nCancellation policy: Cancellations made 15 or more days before the event are eligible for a full refund of the deposit, less any costs already incurred for customised or personalised items. Cancellations made within 15 days of the event are non-refundable, subject to applicable consumer rights and laws.\n\nCustomised items: Once customised or personalised items have been ordered, produced or prepared, their costs are non-refundable, subject to applicable consumer rights and laws.\n\nPayment method: Payments are made by bank transfer to the Provider’s nominated account. Bank details will be provided with the invoice. Alternative methods, such as card payment, may be arranged on request. Any payment fees or surcharges will be disclosed before payment.\n\nOutstanding payments: All outstanding balances must be received or independently verified before FlipBooth commences setup and services. FlipBooth may withhold setup and services if the required payment has not been received or verified by the event date.'),
            q('terms', 'Acknowledgment', 'checkbox', {
                opts: ['I have read and agree to the booking, payment, and cancellation terms.']
            }),
            head('Client responsibilities'),
            q('provide', 'Please tick every box to confirm you will provide each item', 'checkbox', {
                all: true,
                opts: ['A flat, clear space of approximately 3m x 3m with a minimum ceiling height of 3m (additional space may be required for Signature Package bookings or when the Keychain Station add-on is selected).', 'Access to a standard power outlet', 'Safe access for setup and pack-down', 'Suitable shelter for outdoor events']
            }),
            q('provideAll', 'Confirmation', 'checkbox', {
                opts: ['I confirm I will provide all the above items for my event.']
            })
        ]],
        ['Consent and signature', [
            head('📸 Photobooth photo consent 🤎'),
            note('We love sharing real FlipBooth moments to showcase our services and support our small business. 🤎\n\nBy selecting “Yes”, the Client gives FlipBooth permission to use selected photographs taken through the FlipBooth Photobooth during the event for our website, social media, portfolio, advertising and other promotional purposes, without further approval or payment.\n\nWe will select content that is appropriate for promotional use, aiming to showcase the FlipBooth experience in a positive and respectful way.\n\nThe Client agrees to inform guests that photographs may be taken and that selected photos may be used for promotion. Guests who do not wish their photos to be used may notify FlipBooth, and we will make reasonable efforts to honour such requests where the content can be identified.\n\nBy selecting “Yes”, the Client confirms they have read, understood and agreed to these terms.'),
            q('photo', 'Would you be happy for us to use selected photos from your event for our website, social media and marketing?', 'radio', {
                opts: [YES, NO]
            }),
            head('🎥 Photobooth experience video consent'),
            note('We love sharing real FlipBooth moments to showcase our services and support our small business. 🤎\n\nBy selecting “Yes”, the Client gives FlipBooth permission to use selected video footage of guests enjoying and interacting with the photobooth for our website, social media, portfolio, advertising and other promotional purposes.\n\nFlipBooth will select appropriate content and make reasonable efforts to respect guests who do not wish to be featured.'),
            q('video', 'Would you be happy for us to capture and use selected videos of the FlipBooth experience at your event for our website, social media and marketing? 🤎', 'radio', {
                opts: [YES, NO]
            }),
            head('Event date changes'),
            note('Requests to change the event date must be made in writing and are subject to availability. Both parties must agree to the new date.'),
            q('dateAck', 'Acknowledgment', 'checkbox', {
                opts: ['I understand the policy regarding date changes.']
            }),
            head('Equipment care and guest conduct'),
            note('The Client is responsible for ensuring guests treat the equipment and props respectfully. Any damage caused by misuse or negligence may be charged to the Client. The Provider (including all on-site attendants) reserves the right to suspend service if guest behaviour becomes unsafe.'),
            q('conductAck', 'Acknowledgment', 'checkbox', {
                opts: ['I understand my responsibilities regarding equipment and guest conduct.']
            }),
            head('How you found us'),
            q('source', 'How did you hear about our business?', 'checkbox', {
                hint: 'Your answer helps us understand which marketing and referrals work best.',
                opts: ['Google Search', 'Facebook', 'Instagram', 'TikTok', 'Referral (please tell us who)', 'Previous Client', 'Other']
            }),
            q('referrer', 'Who referred you?', 'text', {
                show: ['source', 'Referral (please tell us who)']
            }),
            q('sourceOther', 'Please tell us where', 'text', {
                show: ['source', 'Other']
            }),
            head('Agreement and signature'),
            q('signature', 'Digital signature (full name)', 'text', {
                hint: 'By typing your full name, you agree to all terms in this form and confirm your booking.'
            })
        ]]
    ];

    const $ = s => document.querySelector(s),
        form = $('#form');
    const fields = STEPS.flatMap(s => s[1]).filter(f => f.key);
    const esc = s => s.replace(/"/g, '&quot;');
    let step = 0,
        sending = false;

    function html(f) {
        if (f.note) return `<p class="note">${f.note}</p>`;
        if (f.head) return `<h2>${f.head}</h2>`;
        const star = f.req ? ' <span class="req" aria-hidden="true">*</span>' : ' <span class="hint">(optional)</span>';
        const hint = f.hint ? `<p class="hint">${f.hint}</p>` : '';
        const attr = `name="${f.key}" id="${f.key}" ${f.req ? 'aria-required="true"' : ''} aria-describedby="${f.key}-err"`;
        const err = `<p class="err" id="${f.key}-err" role="alert"></p>`;
        if (f.opts) return `<fieldset data-key="${f.key}"><legend>${f.label}${star}</legend>${hint}${f.opts.map(o => `<label class="opt"><input type="${f.type}" name="${f.key}" value="${esc(o)}" aria-describedby="${f.key}-err"><span>${o}</span></label>`).join('')}${err}</fieldset>`;
        const input = f.type === 'textarea' ? `<textarea rows="4" maxlength="2000" ${attr}></textarea>` : `<input type="${f.type}" maxlength="200" autocomplete="${f.auto || 'off'}" ${attr}>`;
        return `<fieldset data-key="${f.key}"><label class="label" for="${f.key}">${f.label}${star}</label>${hint}${input}${err}</fieldset>`;
    }
    form.innerHTML = STEPS.map(([title, items]) => `<section hidden><h2 tabindex="-1">${title}</h2>${items.map(html).join('')}</section>`).join('') +
        '<input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><p class="err" id="status" role="alert"></p><nav><button type="button" class="back">Back</button><button type="submit" id="next"></button></nav>';
    const today = new Date();
    $('#date').min = new Date(today - today.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);

    const value = f => f.opts ?
        [...form.querySelectorAll(`[name="${f.key}"]:checked`)].map(i => i.value) :
        form.elements[f.key].value.trim();
    const visible = f => !f.show || [].concat(value(fields.find(x => x.key === f.show[0]))).includes(f.show[1]);
    const toggle = () => fields.forEach(f => form.querySelector(`[data-key="${f.key}"]`).hidden = !visible(f));

    function problem(f) {
        if (!visible(f)) return '';
        const v = value(f);
        if (f.all && v.length < f.opts.length) return 'Please tick every box to continue.';
        if (f.key === 'date' && !form.elements.date.validity.valid) return 'Please choose today or a future date.';
        if (f.req && !v.length) return f.opts ? 'Please choose an option.' : 'Please complete this field.';
        if (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Enter a valid email address, e.g. name@example.com.';
        if (f.type === 'tel' && !/^(\+?61|0)[2-478]\d{8}$/.test(v.replace(/[\s()-]/g, ''))) return 'Enter a valid Australian phone number.';
        return '';
    }

    function check(i) {
        let first;
        STEPS[i][1].filter(f => f.key).forEach(f => {
            const message = problem(f),
                box = form.querySelector(`[data-key="${f.key}"]`);
            box.querySelector('.err').textContent = message;
            box.querySelectorAll('input,textarea').forEach(el => el.setAttribute('aria-invalid', !!message));
            if (message && !first) first = box.querySelector('input,textarea');
        });
        first?.focus();
        return !first;
    }

    function show(i, focus) {
        step = i;
        form.querySelectorAll('section').forEach((s, n) => s.hidden = n !== i);
        $('#progress').innerHTML = STEPS.map((s, n) => `<li class="${n === i ? 'on' : n < i ? 'past' : ''}" aria-label="Step ${n + 1}: ${s[0]}" ${n === i ? 'aria-current="step"' : ''}>${n + 1}</li>`).join('');
        $('.back').hidden = !i;
        $('#next').textContent = i === STEPS.length - 1 ? 'Submit booking form' : 'Continue';
        if (focus) {
            form.querySelectorAll('section h2:first-child')[i].focus();
            $('#progress').scrollIntoView();
        }
    }

    function busy(on) {
        sending = on;
        $('#next').disabled = $('.back').disabled = on;
        $('#next').textContent = on ? 'Sending…' : 'Submit booking form';
    }

    form.addEventListener('change', toggle);
    $('.back').onclick = () => show(step - 1, true);
    form.addEventListener('submit', async e => {
        e.preventDefault();
        if (sending || !check(step)) return;
        if (step < STEPS.length - 1) return show(step + 1, true);
        for (let i = 0; i < STEPS.length; i++) {
            show(i);
            if (!check(i)) return;
        }
        show(STEPS.length - 1);
        const answers = {};
        fields.forEach(f => {
            if (visible(f)) answers[f.key] = [].concat(value(f)).join('\n');
        });
        $('#status').textContent = '';
        if (!ENDPOINT) return $('#status').textContent = 'This form is not connected yet. Please email info@flipbooth.com.au.';
        busy(true);
        const abort = new AbortController(),
            timer = setTimeout(() => abort.abort(), 45000);
        try {
            const res = await fetch(ENDPOINT, {
                method: 'POST',
                body: JSON.stringify({
                    answers,
                    website: form.elements.website.value
                }),
                signal: abort.signal
            });
            const data = await res.json();
            if (!data.ok) throw new Error(data.error);
            form.hidden = $('#progress').hidden = true;
            const done = $('#done');
            done.innerHTML = `<section><h2>Thank you.<br>Your booking form has been received</h2><p>${data.emailed ? 'A copy of your answers has been emailed to you. Please check your junk folder if you can’t see it.' : 'We saved your answers, but your email copy hasn’t been sent yet. You don’t need to submit again. Contact info@flipbooth.com.au if it doesn’t arrive.'}</p><p>This confirms we received your details. It doesn’t confirm any changes or additional requests, and your date is secured once your deposit is received.</p><p><a href="https://flipbooth.com.au/">Return to FlipBooth</a></p></section>`;
            done.hidden = false;
            done.focus();
        } catch (err) {
            busy(false);
            $('#status').textContent = 'We couldn’t confirm that your form was received. Your answers are still here, so please try again, or email info@flipbooth.com.au.';
        }
    });
    toggle();
    show(0);
})();