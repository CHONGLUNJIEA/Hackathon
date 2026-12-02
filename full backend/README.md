# Smart Campus Facility Booking System

The Java application is in `Hackathon/src/main/java`. It uses JDK APIs only and
plain arrays for runtime storage and request parameters.

## Compile and run

From the `Hackathon` directory, compile with JDK 25:

```powershell
$sources = Get-ChildItem .\src\main\java -Recurse -Filter *.java |
    ForEach-Object { $_.FullName }
javac --release 25 -d out $sources
java -cp out api.BookingHttpServer
```

The API listens on port `8080`. Run the console demonstration in another
terminal with `java -cp out main.ConsoleDemoTest`.

The server creates `data/facilities.txt`, `data/students.txt`, and
`data/bookings.txt` for persistence. AI recommendations are optional; add
`API_KEY`, `API_URL`, and `MODEL` entries to a local `config.txt` to enable them.
Without that file, the booking service uses its deterministic recommendation
fallback.

## API endpoints

- `GET /api/facilities`
- `GET /api/bookings`
- `POST /api/bookings`
- `POST /api/checkin`
- `POST /api/simulate-timeout`
- `GET /api/stats`
- `GET /api/ai-insights`
