/**
 * Generic tally handler that calculates either occurrences or listening duration accumulation.
 * Reused for Questions 1, 2, 3, and 4 to maximize DRY practices.
 */
export function getTopEntity(events, keyExtractor, valueExtractor = null) {
    if (!events || events.length === 0) return null;

    const tally = {};
    events.forEach(event => {
        const key = keyExtractor(event);
        if (!key) return;

        const weight = valueExtractor ? valueExtractor(event) : 1;
        tally[key] = (tally[key] || 0) + weight;
    });

    let topKey = null;
    let maxWeight = -1;

    for (const [key, weight] of Object.entries(tally)) {
        if (weight > maxWeight) {
            maxWeight = weight;
            topKey = key;
        }
    }

    return topKey;
}

/**
 * Determines if a given date falls on Friday night (Friday 5:00 PM to Saturday 3:59 AM)
 */
export function isFridayNight(dateString) {
    const date = new Date(dateString);
    const day = date.getDay();      // 5 = Friday, 6 = Saturday
    const hours = date.getHours();

    if (day === 5 && hours >= 17) return true;
    if (day === 6 && hours < 4) return true;
    return false;
}

/**
 * Question 5: Longest Streak
 */
export function getLongestStreak(events) {
    if (!events || events.length === 0) return null;

    let currentSong = null;
    let currentStreak = 0;
    let maxStreak = 0;
    let maxSongs = [];

    events.forEach(event => {
        const displayString = `${event.song.artist} - ${event.song.title}`;

        if (displayString === currentSong) {
            currentStreak++;
        } else {
            if (currentStreak > maxStreak) {
                maxStreak = currentStreak;
                maxSongs = [currentSong];
            } else if (currentStreak === maxStreak && maxStreak > 0) {
                if (!maxSongs.includes(currentSong)) maxSongs.push(currentSong);
            }
            currentSong = displayString;
            currentStreak = 1;
        }
    });

    // Final check for trailing streaks
    if (currentStreak > maxStreak) {
        maxStreak = currentStreak;
        maxSongs = [currentSong];
    } else if (currentStreak === maxStreak && maxStreak > 0) {
        if (!maxSongs.includes(currentSong)) maxSongs.push(currentSong);
    }

    return maxStreak > 0 ? { songs: maxSongs, length: maxStreak } : null;
}

/**
 * Question 6: Songs listened to on *every* active music day
 */
export function getEveryDaySongs(events) {
    if (!events || events.length === 0) return [];

    const songDaysMap = {}; // displayString -> Set of active dates
    const totalActiveDays = new Set();

    events.forEach(event => {
        const displayString = `${event.song.artist} - ${event.song.title}`;
        // Extract calendar day tracking string locally
        const dateStr = event.timestamp.split('T')[0];

        totalActiveDays.add(dateStr);
        if (!songDaysMap[displayString]) {
            songDaysMap[displayString] = new Set();
        }
        songDaysMap[displayString].add(dateStr);
    });

    const exactTarget = totalActiveDays.size;
    const matchResult = [];

    for (const [songString, daySet] of Object.entries(songDaysMap)) {
        if (daySet.size === exactTarget) {
            matchResult.push(songString);
        }
    }

    return matchResult;
}

/**
 * Question 7: Top up-to-three genres
 */
export function getTopGenres(events) {
    if (!events || events.length === 0) return [];

    const tally = {};
    events.forEach(event => {
        const genre = event.song.genre;
        if (genre) {
            tally[genre] = (tally[genre] || 0) + 1;
        }
    });

    return Object.entries(tally) // a method converts the object into an array of arrays
        .sort((a, b) => b[1] - a[1]) // sorts array in descending order
        .map(entry => entry[0]); // strips away everything except index [0] (the name of genre)
}