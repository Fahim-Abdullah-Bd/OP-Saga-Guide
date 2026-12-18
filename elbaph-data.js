/* =====================================================================
   ELBAPH LIVE DATA
   Level 2: the ANIME episode number and countdown now come from AniList by themselves.
   You still edit this file for the MANGA (chapters), because no free source lists chapter dates.
   The anime numbers below are only a FALLBACK (used if AniList can't be reached).
   Turn the useAPI:false to turn off Anilist.
   ===================================================================== */
window.ELBAPH_DATA = {

  /* ---- 1) MANGA: edit these every week ---- */
  latestChapter: 1202,    // newest manga chapter that is out
  latestVolume:  116,     // newest volume that contains Elbaph chapters
  nextChapterAt: "2027-01-03T00:00:00+09:00",   // !! EXAMPLE: replace with the real date/time (use a +09:00 offset for Japan time)
  prevChapterAt: "2026-12-20T00:00:00+09:00",   // when the latest chapter came out (for the loading bar)
  chapterNote: "Break Next Week",        // optional message under the chapter countdown, e.g. "No chapter next week (break)"
  autoWeeklyChapter: true, // true = if you forget to update, keep counting to the next weekly slot

  /* ---- 2) ANIME: automatic via AniList ---- */
  useApi: true,           // false = ignore AniList and use the fallback numbers below
  anilistId: 21,          // One Piece (anime) on AniList

  /* Fallback values (used only if AniList fails). You can leave these alone for a while. */
  latestEpisode: 1180,
  nextEpisodeAt: "2027-01-10T09:30:00+09:00",   // EXAMPLE
  prevEpisodeAt: "2026-10-04T09:30:00+09:00",   // EXAMPLE
  note: "On Hiatus at the Moment",               // optional message under the episode countdown
  autoWeekly: false,

  /* ---- 3) FIXED FACTS (change only if the saga's structure changes) ---- */
  firstChapter: 1126,
  firstEpisode: 1156,
  firstVolume: 111,
  currentArcStartChapter: 1186,   // the arc currently being published (Warland Kingdom Part 3)
  endingEpisodesBefore: 6,        // "Sono Mirai" aired 1157–1162 (6 episodes) ...
  endingResumeEpisode: 1164       // ... then again from 1164 onward
};
