# Elena's 19. Geburstag

Hierbei handelt es sich um eine kleine Website für den 19. Geburstag von Elena die als Webapp auf ihr Iphone installiert werden soll. 

Allgemeines zur installation

- [Nodejs Installation](https://nodejs.org/en/download) 


Anschließend wird der Projetordner erstellt und darin der Befehl ```npm create vite@latest Geburstag -- --template react-ts``` ausgeführt und ```ESLint``` ausgewählt <br>
In dem neu erstellten Ornder wird nun noch ```npm install``` und ```npm install lucide-react``` ausgeführt <br>

Um nun die Website zu erreichen wird der Befehl ```npm run dev -- --host``` eingegeben. 
Nun ist die Seite per Lokaler Adresse, aber auch per IPv4 Adresse im gleichen Netzwerk erreichbar. 

Um die App nun am Handy sichtbar zu machen wird diese Adresse in Safari geöffnet <br>
Teilen -> Mehr anzeigen -> Zum Home Bildschirm

Um das Projet auf Github zu aktulisieren werden folgende Befehle benötigt

Erstmaliges herunterladen
```
git clone https://github.com/David-Pogner/Elena-Geburtstag.git
```

Andermaliges herunterladen
```
git pull
```

Hochladen
```
git status
git add .
git commit -m "Änderungen"
git push
```