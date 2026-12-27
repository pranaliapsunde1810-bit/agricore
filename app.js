import { initializeApp } from
    "https://www.gstatic.com/firebasejs/12.18.0/firebase-app.js";

import {
    getFirestore,
    collection,
    query,
    orderBy,
    limit,
    onSnapshot
} from
    "https://www.gstatic.com/firebasejs/12.18.0/firebase-firestore.js";


/* =========================================
   FIREBASE CONFIG
   ========================================= */

const firebaseConfig = {

    apiKey: "YOUR_API_KEY",

    authDomain: "YOUR_PROJECT.firebaseapp.com",

    projectId: "petioliq",

    storageBucket: "YOUR_STORAGE_BUCKET",

    messagingSenderId: "YOUR_SENDER_ID",

    appId: "YOUR_APP_ID"

};


/* =========================================
   INITIALIZE FIREBASE
   ========================================= */

const app = initializeApp(firebaseConfig);

const db = getFirestore(app);


/* =========================================
   CONNECTION STATUS
   ========================================= */

const connectionStatus =
    document.getElementById("connectionStatus");

connectionStatus.innerText =
    "● Connecting to Firestore";


/* =========================================
   WAVELENGTHS
   ========================================= */

const wavelengths = [

    410,
    435,
    460,
    485,
    510,
    535,
    560,
    585,
    610,
    645,
    680,
    705,
    730,
    760,
    810,
    860,
    900,
    940

];


/* =========================================
   FIRESTORE COLLECTION
   ========================================= */

const samplesRef =
    collection(db, "samples");


const latestQuery = query(

    samplesRef,

    orderBy("timestamp", "desc"),

    limit(1)

);


/* =========================================
   LISTEN FOR NEW SAMPLE
   ========================================= */

onSnapshot(

    latestQuery,

    (snapshot) => {

        connectionStatus.innerText =
            "● Firestore Connected";


        if (snapshot.empty) {

            document.getElementById("sampleId")
                .innerText =
                "No samples yet";

            document.getElementById("systemStatus")
                .innerText =
                "● Waiting";

            return;

        }


        const documentData =
            snapshot.docs[0].data();


        displaySample(documentData);

    },


    (error) => {

        console.error(error);

        connectionStatus.innerText =
            "● Firestore Error";

        document.getElementById("systemStatus")
            .innerText =
            "● Database Error";

    }

);


/* =========================================
   DISPLAY SAMPLE
   ========================================= */

function displaySample(data) {

    document.getElementById("sampleId")
        .innerText =
        data.sampleId || "Unknown";


    let timeText = "--";


    if (data.timestamp) {

        try {

            const date =
                data.timestamp.toDate();

            timeText =
                date.toLocaleString();

        } catch {

            timeText =
                String(data.timestamp);

        }

    }


    document.getElementById("timestamp")
        .innerText =
        timeText;


    /* =====================================
       NPK
       ===================================== */

    const N =
        Number(data.N ?? data.nitrogen ?? 0);

    const P =
        Number(data.P ?? data.phosphorus ?? 0);

    const K =
        Number(data.K ?? data.potassium ?? 0);


    document.getElementById("nitrogen")
        .innerText =
        N.toFixed(2);


    document.getElementById("phosphorus")
        .innerText =
        P.toFixed(2);


    document.getElementById("potassium")
        .innerText =
        K.toFixed(2);


    updateStatus(
        "nStatus",
        N
    );

    updateStatus(
        "pStatus",
        P
    );

    updateStatus(
        "kStatus",
        K
    );


    /* =====================================
       RECOMMENDATION
       ===================================== */

    let recommendation =
        data.recommendation;


    if (!recommendation) {

        recommendation =
            generateRecommendation(
                N,
                P,
                K
            );

    }


    document.getElementById("recommendation")
        .innerText =
        recommendation;


    /* =====================================
       SYSTEM
       ===================================== */

    document.getElementById("systemStatus")
        .innerText =
        "● Sample Ready";


    /* =====================================
       SPECTRUM
       ===================================== */

    displaySpectrum(data);

}


/* =========================================
   NUTRIENT STATUS
   ========================================= */

function updateStatus(id, value) {

    let text = "Normal";


    if (value < 0.5) {

        text = "Low";

    }

    else if (value > 2.5) {

        text = "High";

    }


    document.getElementById(id)
        .innerText =
        text;

}


/* =========================================
   SIMPLE RECOMMENDATION ENGINE
   ========================================= */

function generateRecommendation(N, P, K) {

    let recommendations = [];


    if (N < 1.0) {

        recommendations.push(
            "Nitrogen support recommended."
        );

    }


    if (P < 0.5) {

        recommendations.push(
            "Phosphorus support recommended."
        );

    }


    if (K < 1.0) {

        recommendations.push(
            "Potassium support recommended."
        );

    }


    if (recommendations.length === 0) {

        return "NPK appears balanced. Continue monitoring and follow crop-stage recommendations.";

    }


    return recommendations.join(" ");

}


/* =========================================
   SPECTRUM TABLE
   ========================================= */

function displaySpectrum(data) {

    const table =
        document.getElementById("spectrumTable");


    table.innerHTML = "";


    wavelengths.forEach(

        (nm, index) => {

            const channel =
                String.fromCharCode(
                    65 + index
                );


            const possibleNames = [

                `ch${index + 1}`,

                `channel${index + 1}`,

                `nm${nm}`,

                `spectrum${index + 1}`

            ];


            let value = null;


            for (
                const name
                of possibleNames
            ) {

                if (
                    data[name] !== undefined
                ) {

                    value =
                        Number(data[name]);

                    break;

                }

            }


            /* Alternative field names */

            const directNames = [

                "A","B","C","D","E","F",
                "G","H","I","J","K","L",
                "R","S","T","U","V","W"

            ];


            if (
                value === null &&
                data[directNames[index]]
                !== undefined
            ) {

                value =
                    Number(
                        data[
                            directNames[index]
                        ]
                    );

            }


            const row =
                document.createElement("tr");


            row.innerHTML = `

                <td>${channel}</td>

                <td>${nm} nm</td>

                <td>
                    ${
                        value === null
                        ? "--"
                        : value.toFixed(2)
                    }
                </td>

            `;


            table.appendChild(row);

        }

    );

}