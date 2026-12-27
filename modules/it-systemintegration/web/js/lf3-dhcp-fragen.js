/* Lernfeld 3: Fragen, Antworten und Feedback der fiktiven DHCP-Übung. Keine Auswertung. */
(function (g) {
  "use strict";
  var Q = [
    { id: "q1", prompt: "Wozu dient DHCP in diesem Übungsfall?", correct: "automatisch", options: [
      { id: "automatisch", label: "Mira-01 erhält automatisch seine IPv4-Einstellungen.", feedback: "Richtig. DHCP liefert hier auch die Netzmaske und die Adressen von Gateway und DNS-Server." },
      { id: "kabel", label: "Mira-01 ermittelt die MAC-Adresse des Gateways.", feedback: "Dafür nutzt Mira-01 später ARP. DHCP teilt dem Laptop zunächst die IPv4-Adresse des Gateways mit." },
      { id: "name", label: "Mira-01 erfährt die IPv4-Adresse des Wikis zu dessen Namen.", feedback: "Das leistet DNS. DHCP nennt Mira-01 den DNS-Server, an den es die Frage richten kann." }
    ]},
    { id: "q2", prompt: "Welche Angabe liefert die Simulation für Mira-01 als IPv4-Adresse?", correct: "adresse", options: [
      { id: "adresse", label: "192.168.10.25", feedback: "Richtig. Das ist die Adresse in der simulierten Antwort. Präfix, Gateway und DNS-Server stehen daneben." },
      { id: "gateway", label: "192.168.10.1", feedback: "Nein. 192.168.10.1 ist in der Simulation das Gateway, nicht die Adresse des Clients." },
      { id: "dns", label: "192.168.10.2", feedback: "Nein. 192.168.10.2 ist in der Simulation der DNS-Server, nicht die Adresse des Clients." }
    ]},
    { id: "q3", prompt: "Welche Reihenfolge zeigt DORA beim ersten Start von Mira-01?", correct: "dora", options: [
      { id: "dora", label: "Discover → Offer → Request → Acknowledgment", feedback: "Richtig. Mira-01 sucht, der Server bietet an, Mira-01 fordert an und der Server bestätigt." },
      { id: "nur", label: "Discover → Request → Offer → Acknowledgment", feedback: "Mit dem Request wählt Mira-01 ein Angebot aus. Das Offer muss dafür bereits vorliegen." },
      { id: "wlan", label: "Request → Offer → Discover → Acknowledgment", feedback: "Beim ersten Start sucht Mira-01 zunächst mit Discover nach einem Server. Request bezieht sich hier schon auf ein bestimmtes Angebot." }
    ]},
    { id: "q4", prompt: "Woran erkennt Mira-01, dass der Server die Adresse 192.168.10.25 verbindlich zugeteilt hat?", correct: "ack", options: [
      { id: "ack", label: "Am Acknowledgment des Servers.", feedback: "Richtig. Mit dem ACK bestätigt der Server die Zuteilung für die Dauer der Lease." },
      { id: "zweck", label: "Am Offer des Servers.", feedback: "Das Offer enthält schon die Adresse. Es ist aber nur ein Angebot, das Mira-01 erst auswählen muss." },
      { id: "lesen", label: "Am gesendeten Request des Laptops.", feedback: "Mit dem Request fordert Mira-01 selbst die Adresse an. Die Bestätigung der Gegenseite steht noch aus." }
    ]}
  ];
  g.LF3_DHCP_FRAGEN = Q;
  if (typeof module !== "undefined" && module.exports) module.exports = Q;
})(typeof globalThis !== "undefined" ? globalThis : this);
