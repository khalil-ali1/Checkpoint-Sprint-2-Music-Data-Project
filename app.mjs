import { getUserIDs, getListenEvents, getSong } from './data.mjs';
import * as analytics from './analytics.mjs';

document.addEventListener('DOMContentLoaded', async () => {
    const userSelector = document.getElementById('user-selector');
    const resultsContainer = document.getElementById('results-container');

    // Populate dynamic dropdown list options natively
    try {
        const ids = await getUserIDs();
        ids.forEach(id => {
            const el = document.createElement('option');
            el.value = id;
            el.textContent = `User ${id}`;
            userSelector.appendChild(el);
        });
    } catch (err) {
        resultsContainer.innerHTML = `<p>An error occurred mapping user initialization configuration flags.</p>`;
        return;
    }

    userSelector.addEventListener('change', async (e) => {
        const activeUser = e.target.value;
        if (!activeUser) {
            resultsContainer.innerHTML = `<p>Please choose a user from the dropdown menu above to view their analytics.</p>`;
            return;
        }

        resultsContainer.innerHTML = `<p>Hydrating analytic timeline arrays...</p>`;

        try {
            const rawEvents = await getListenEvents(activeUser);

            // Edge Case Isolation: User 4 has no data, handle smoothly
            if (!rawEvents || rawEvents.length === 0) {
                resultsContainer.innerHTML = `<p>This user didn't listen to any songs.</p>`;
                return;
            }

            // Securely map the exact 'song_id' property from your dataset
            const hydratedEvents = [];
            for (const ev of rawEvents) {
                const songMeta = await getSong(ev.song_id); 

                if (songMeta) {
                    hydratedEvents.push({
                        ...ev,
                        song: songMeta
                    });
                }
            }

            // Secondary safety check: Ensure we still have data after hydration (fetch, mix, compare and process data)
            if (hydratedEvents.length === 0) {
                resultsContainer.innerHTML = `<p>This user didn't listen to any valid songs.</p>`;
                return;
            }

            const fridayNightEvents = hydratedEvents.filter(ev => analytics.isFridayNight(ev.timestamp));

            // Query calculations
            const songCount = analytics.getTopEntity(hydratedEvents, ev => `${ev.song.artist} - ${ev.song.title}`);
            const songTime = analytics.getTopEntity(hydratedEvents, ev => `${ev.song.artist} - ${ev.song.title}`, ev => ev.song.duration_seconds);
            const artistCount = analytics.getTopEntity(hydratedEvents, ev => ev.song.artist);
            const artistTime = analytics.getTopEntity(hydratedEvents, ev => ev.song.artist, ev => ev.song.duration_seconds);

            const friCount = analytics.getTopEntity(fridayNightEvents, ev => `${ev.song.artist} - ${ev.song.title}`);
            const friTime = analytics.getTopEntity(fridayNightEvents, ev => `${ev.song.artist} - ${ev.song.title}`, ev => ev.song.duration_seconds);

            const streakData = analytics.getLongestStreak(hydratedEvents);
            const everydaySongs = analytics.getEveryDaySongs(hydratedEvents);
            const globalGenres = analytics.getTopGenres(hydratedEvents);

            // DOM Node Generation Buffer
            let htmlPayload = '';

            if (songCount) htmlPayload += `<h3>Most listened song (count)</h3><p>${songCount}</p>`;
            if (songTime) htmlPayload += `<h3>Most listened song (time)</h3><p>${songTime}</p>`;
            if (artistCount) htmlPayload += `<h3>Most listened artist (count)</h3><p>${artistCount}</p>`;
            if (artistTime) htmlPayload += `<h3>Most listened artist (time)</h3><p>${artistTime}</p>`;

            // Conditional Visibility Guard: Completely hide question if no Friday night data exists
            if (fridayNightEvents.length > 0) {
                if (friCount) htmlPayload += `<h3>Friday night song (count)</h3><p>${friCount}</p>`;
                if (friTime) htmlPayload += `<h3>Friday night song (time)</h3><p>${friTime}</p>`;
            }

            if (streakData && streakData.songs.length > 0) {
                htmlPayload += `<h3>Longest streak song</h3><p>${streakData.songs.join(', ')} (length: ${streakData.length})</p>`;
            }

            // Conditional Visibility Guard: Completely hide question if no songs qualify
            if (everydaySongs && everydaySongs.length > 0) {
                htmlPayload += `<h3>Every day songs</h3><p>${everydaySongs.join(', ')}</p>`;
            }

            // Dynamic Title Guard for Genres: Adapts clean headers dynamically based on unique count
            if (globalGenres && globalGenres.length > 0) {
                const topSlice = globalGenres.slice(0, 3);
                let headerTitle = '';

                if (topSlice.length === 3) {
                    headerTitle = 'Top three genres';
                } else if (topSlice.length === 2) {
                    headerTitle = 'Top two genres';
                } else {
                    headerTitle = 'Top genre';
                }

                htmlPayload += `<h3>${headerTitle}</h3><p>${topSlice.join(', ')}</p>`;
            }

            resultsContainer.innerHTML = htmlPayload;

        } catch (processError) {
            resultsContainer.innerHTML = `<p>Error loading analytical view summaries: ${processError.message}</p>`;
            console.error(processError);
        }
    });
});