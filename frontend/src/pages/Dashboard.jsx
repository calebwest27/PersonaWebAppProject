import { useState, useEffect, useRef } from 'react'
import './Dashboard.css'

const API = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'
const MAX_IMAGE_SIZE = 1024 * 1024 // 1 MB per image
const MAX_CONTENT_SIZE = 12 * 1024 * 1024 // leave room under MongoDB's 16 MB limit

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('Unable to read image.'))
    reader.readAsDataURL(file)
  })
}

function Dashboard() {
  const [previewMode, setPreviewMode] = useState(false)
  const [dataLoaded, setDataLoaded] = useState(false)
  const [saveStatus, setSaveStatus] = useState('')
  const skipInitialSave = useRef(true)

  // PROFILE
  const [realName, setRealName] = useState('')
  const [username, setUsername] = useState('')
  const [profilePhoto, setProfilePhoto] = useState(null)

  // PLAYLISTS
  const [spotifyLink, setSpotifyLink] = useState('')
  const [playlistUrl, setPlaylistUrl] = useState('')
  const [spotifyError, setSpotifyError] = useState('')

  // PHOTOS
  const [photos, setPhotos] = useState([])
  const [photoError, setPhotoError] = useState('')
  const [photoSize, setPhotoSize] = useState('medium')

  // STORIES
  const [stories, setStories] = useState([])
  const [storyTitle, setStoryTitle] = useState('')
  const [storyContent, setStoryContent] = useState('')

  // RECIPES
  const [recipes, setRecipes] = useState([])
  const [recipeTitle, setRecipeTitle] = useState('')
  const [recipeContent, setRecipeContent] = useState('')
  const [recipePhotos, setRecipePhotos] = useState([])
  const [recipePhotoError, setRecipePhotoError] = useState('')

  // VIDEOS
  const [videos, setVideos] = useState([])
  const [videoTitle, setVideoTitle] = useState('')
  const [videoUrl, setVideoUrl] = useState('')
  const [videoError, setVideoError] = useState('')

  // ACHIEVEMENTS
  const [achievements, setAchievements] = useState([])
  const [achievementTitle, setAchievementTitle] = useState('')
  const [achievementDescription, setAchievementDescription] = useState('')
  const [achievementPhoto, setAchievementPhoto] = useState(null)
  const [achievementError, setAchievementError] = useState('')

  // LOAD ACCOUNT AND SAVED PERSONA
  useEffect(() => {
    async function loadPersona() {
      const token = localStorage.getItem('personaToken')

      if (!token) {
        window.location.href = '/login'
        return
      }

      try {
        const userResponse = await fetch(`${API}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        })

        if (!userResponse.ok) {
          localStorage.removeItem('personaToken')
          window.location.href = '/login'
          return
        }

        const user = await userResponse.json()
        setRealName(user.name || '')
        setUsername(user.username || '')

        const response = await fetch(
          `${API}/persona/${encodeURIComponent(user.username)}`
        )

        if (!response.ok) throw new Error('Could not load Persona.')

        const data = await response.json()
        const content = data.content || {}

        setProfilePhoto(content.profilePhoto || null)
        setPlaylistUrl(content.playlistUrl || '')
        setSpotifyLink(content.spotifyLink || '')
        setPhotos(content.photos || [])
        setStories(content.stories || [])
        setRecipes(content.recipes || [])
        setVideos(content.videos || [])
        setAchievements(content.achievements || [])
      } catch (error) {
        console.error('Error loading Persona:', error)
        setSaveStatus('Unable to load saved content')
      } finally {
        setDataLoaded(true)
      }
    }

    loadPersona()
  }, [])

  // SAVE ALL PERSONA CONTENT TO MONGODB

useEffect(() => {
  if (!dataLoaded) return

  if (skipInitialSave.current) {
    skipInitialSave.current = false
    return
  }

    const token = localStorage.getItem('personaToken')
    if (!token) return

    const saveTimer = setTimeout(async () => {
      setSaveStatus('Saving...')

      const content = {
        profilePhoto,
        playlistUrl,
        spotifyLink,
        photos,
        stories: stories.map(({ expanded, ...story }) => story),
        recipes: recipes.map(({ expanded, ...recipe }) => recipe),
        videos,
        achievements,
      }

      try {
        const contentSize = new Blob([JSON.stringify(content)]).size

        if (contentSize > MAX_CONTENT_SIZE) {
          throw new Error(
            'Your content is too large to save. Try removing some large images.'
          )
        }

        const response = await fetch(`${API}/persona`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ content }),
        })

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}))
          throw new Error(errorData.detail || 'Save failed.')
        }

        setSaveStatus('All changes saved')
      } catch (error) {
        console.error('Error saving Persona:', error)
        setSaveStatus(error.message || 'Unable to save changes')
      }
    }, 800)

    return () => clearTimeout(saveTimer)
  }, [
    dataLoaded,
    profilePhoto,
    playlistUrl,
    spotifyLink,
    photos,
    stories,
    recipes,
    videos,
    achievements,
  ])

  // FADE OUT SAVE MESSAGE
  useEffect(() => {
    if (saveStatus !== 'All changes saved') return

    const fadeTimer = setTimeout(() => {
      setSaveStatus('Fading out')
    }, 2000)

    const removeTimer = setTimeout(() => {
      setSaveStatus('')
    }, 2500)

    return () => {
      clearTimeout(fadeTimer)
      clearTimeout(removeTimer)
    }
  }, [saveStatus])

  const features = [
    { icon: '📸', title: 'Photos & Albums', description: 'Share your favorite moments.', link: '#photos' },
    { icon: '🎵', title: 'Spotify Playlists', description: 'Share your favorite Spotify playlists.', link: '#playlists' },
    { icon: '✍️', title: 'Stories', description: 'Write and share your thoughts.', link: '#stories' },
    { icon: '🍳', title: 'Recipes', description: 'Share your favorite creations.', link: '#recipes' },
    { icon: '🎬', title: 'Videos', description: 'Show more of what makes you, you.', link: '#videos' },
    { icon: '🏆', title: 'Achievements', description: "Show off what you've accomplished.", link: '#achievements' },
  ]

  // PROFILE PHOTO
  async function handleProfilePhoto(event) {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      alert('Please choose an image file.')
      event.target.value = ''
      return
    }

    if (file.size > MAX_IMAGE_SIZE) {
      alert('Please choose an image smaller than 1 MB.')
      event.target.value = ''
      return
    }

    try {
      setProfilePhoto(await fileToDataUrl(file))
    } catch {
      alert('Unable to read this image.')
    }

    event.target.value = ''
  }

  // SPOTIFY PLAYLIST
  function addPlaylist() {
    try {
      const url = new URL(spotifyLink.trim())

      if (url.hostname !== 'open.spotify.com') throw new Error()

      const match = url.pathname.match(/^\/playlist\/([a-zA-Z0-9]+)\/?$/)
      if (!match) throw new Error()

      setPlaylistUrl(`https://open.spotify.com/embed/playlist/${match[1]}`)
      setSpotifyError('')
    } catch {
      setSpotifyError('Please enter a valid Spotify playlist link.')
      setPlaylistUrl('')
    }
  }

  // PHOTOS
  async function addPhotos(event) {
    const files = Array.from(event.target.files || [])
    event.target.value = ''

    const imageFiles = files.filter(file => file.type.startsWith('image/'))

    if (imageFiles.length !== files.length) {
      setPhotoError('Only image files can be uploaded.')
    } else {
      setPhotoError('')
    }

    const oversized = imageFiles.filter(file => file.size > MAX_IMAGE_SIZE)

    if (oversized.length > 0) {
      setPhotoError('Each photo must be smaller than 1 MB.')
    }

    const validFiles = imageFiles.filter(file => file.size <= MAX_IMAGE_SIZE)

    try {
      const newPhotos = await Promise.all(
        validFiles.map(async file => ({
          id: `${Date.now()}-${Math.random()}`,
          name: file.name,
          url: await fileToDataUrl(file),
          createdAt: Date.now(),
        }))
      )

      setPhotos(current => [...current, ...newPhotos])
    } catch {
      setPhotoError('Unable to read one or more photos.')
    }
  }

  function removePhoto(id) {
    setPhotos(current => current.filter(photo => photo.id !== id))
  }

  // STORIES
  function addStory() {
    if (!storyTitle.trim() || !storyContent.trim()) return

    setStories(current => [
      ...current,
      {
        id: `${Date.now()}-${Math.random()}`,
        title: storyTitle.trim(),
        content: storyContent.trim(),
        expanded: false,
        createdAt: Date.now(),
      },
    ])

    setStoryTitle('')
    setStoryContent('')
  }

  function toggleStory(id) {
    setStories(current =>
      current.map(story =>
        story.id === id ? { ...story, expanded: !story.expanded } : story
      )
    )
  }

  function removeStory(id) {
    setStories(current => current.filter(story => story.id !== id))
  }

  // RECIPE PHOTOS
  async function handleRecipePhotoChange(event) {
    const files = Array.from(event.target.files || [])
    event.target.value = ''

    const imageFiles = files.filter(file => file.type.startsWith('image/'))

    if (imageFiles.length !== files.length) {
      setRecipePhotoError('Only image files can be uploaded.')
    } else {
      setRecipePhotoError('')
    }

    if (imageFiles.some(file => file.size > MAX_IMAGE_SIZE)) {
      setRecipePhotoError('Each recipe photo must be smaller than 1 MB.')
    }

    const validFiles = imageFiles.filter(file => file.size <= MAX_IMAGE_SIZE)

    try {
      const newPhotos = await Promise.all(
        validFiles.map(async file => ({
          id: `${Date.now()}-${Math.random()}`,
          name: file.name,
          url: await fileToDataUrl(file),
        }))
      )

      setRecipePhotos(newPhotos)
    } catch {
      setRecipePhotoError('Unable to read one or more recipe photos.')
    }
  }

  function addRecipe() {
    if (!recipeTitle.trim() || !recipeContent.trim()) return

    setRecipes(current => [
      ...current,
      {
        id: `${Date.now()}-${Math.random()}`,
        title: recipeTitle.trim(),
        content: recipeContent.trim(),
        photos: recipePhotos,
        expanded: false,
        createdAt: Date.now(),
      },
    ])

    setRecipeTitle('')
    setRecipeContent('')
    setRecipePhotos([])
    setRecipePhotoError('')
  }

  function toggleRecipe(id) {
    setRecipes(current =>
      current.map(recipe =>
        recipe.id === id ? { ...recipe, expanded: !recipe.expanded } : recipe
      )
    )
  }

  function removeRecipe(id) {
    setRecipes(current => current.filter(recipe => recipe.id !== id))
  }

  // VIDEOS: YOUTUBE AND VIMEO LINKS
  function addVideo() {
    if (!videoTitle.trim() || !videoUrl.trim()) {
      setVideoError('Please enter a title and video link.')
      return
    }

    try {
      const url = new URL(videoUrl.trim())
      const host = url.hostname.replace(/^www\./, '')
      let embedUrl = ''

      if (host === 'youtube.com' || host === 'm.youtube.com') {
        let id = url.searchParams.get('v')

        if (!id) {
          const match = url.pathname.match(/^\/(?:embed|shorts)\/([^/?]+)/)
          id = match?.[1]
        }

        if (id && /^[a-zA-Z0-9_-]{11}$/.test(id)) {
          embedUrl = `https://www.youtube-nocookie.com/embed/${id}`
        }
      } else if (host === 'youtu.be') {
        const id = url.pathname.split('/').filter(Boolean)[0]

        if (id && /^[a-zA-Z0-9_-]{11}$/.test(id)) {
          embedUrl = `https://www.youtube-nocookie.com/embed/${id}`
        }
      } else if (host === 'vimeo.com' || host === 'player.vimeo.com') {
        const match = url.pathname.match(/\/(?:video\/)?(\d+)/)
        if (match) embedUrl = `https://player.vimeo.com/video/${match[1]}`
      }

      if (!embedUrl) throw new Error()

      setVideos(current => [
        ...current,
        {
          id: `${Date.now()}-${Math.random()}`,
          title: videoTitle.trim(),
          url: embedUrl,
          type: 'embed',
          createdAt: Date.now(),
        },
      ])

      setVideoTitle('')
      setVideoUrl('')
      setVideoError('')
    } catch {
      setVideoError('Please enter a valid YouTube or Vimeo link.')
    }
  }

  function removeVideo(id) {
    setVideos(current => current.filter(video => video.id !== id))
  }

  // ACHIEVEMENT PHOTO
  async function handleAchievementPhoto(event) {
    const file = event.target.files?.[0]
    if (!file) return

    event.target.value = ''

    if (!file.type.startsWith('image/')) {
      setAchievementError('Please select an image.')
      return
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setAchievementError('Please choose an image smaller than 1 MB.')
      return
    }

    try {
      setAchievementPhoto({
        name: file.name,
        url: await fileToDataUrl(file),
      })
      setAchievementError('')
    } catch {
      setAchievementError('Unable to read this image.')
    }
  }

  function addAchievement() {
    if (!achievementTitle.trim() || !achievementPhoto) {
      setAchievementError('Please add a title and photo.')
      return
    }

    const words = achievementDescription.trim().split(/\s+/).filter(Boolean)

    if (words.length > 50) {
      setAchievementError('Description must be 50 words or fewer.')
      return
    }

    setAchievements(current => [
      ...current,
      {
        id: `${Date.now()}-${Math.random()}`,
        title: achievementTitle.trim(),
        description: achievementDescription.trim(),
        photo: achievementPhoto,
        createdAt: Date.now(),
      },
    ])

    setAchievementTitle('')
    setAchievementDescription('')
    setAchievementPhoto(null)
    setAchievementError('')
  }

  function removeAchievement(id) {
    setAchievements(current =>
      current.filter(achievement => achievement.id !== id)
    )
  }

  // HELPERS
  function renderPreview(content, expanded) {
    const words = content.trim().split(/\s+/)
    if (expanded || words.length <= 30) return content
    return words.slice(0, 30).join(' ') + '...'
  }

  const newestFirst = items =>
    [...items].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))

  const hasContent =
    photos.length > 0 ||
    playlistUrl ||
    stories.length > 0 ||
    recipes.length > 0 ||
    videos.length > 0 ||
    achievements.length > 0

  // PERSONA PREVIEW
  if (previewMode) {
    return (
      <div className="persona-preview-page">
        <header className="persona-preview-nav">
          <a href="/" className="dashboard-logo">persona<span>.</span></a>
          <button type="button" onClick={() => setPreviewMode(false)}>
            ← Back to Dashboard
          </button>
        </header>

        <main className="persona-public-page">
          <section className="persona-profile">
            {profilePhoto ? (
              <img className="persona-profile-photo" src={profilePhoto} alt={realName || 'Profile'} />
            ) : (
              <div className="persona-profile-placeholder">
                {realName.trim() ? realName.trim().charAt(0).toUpperCase() : '?'}
              </div>
            )}

            <h1>{realName || 'Your Name'}</h1>
            <p className="persona-username">@{username || 'username'}</p>
          </section>

          {!hasContent ? (
            <div className="persona-empty-preview">
              <h2>Your Persona is taking shape<span>.</span></h2>
              <p>Once you add content to your dashboard, it will appear here.</p>
            </div>
          ) : (
            <div className="persona-content">
              {photos.length > 0 && (
                <section className="persona-content-section">
                  <h2>Photos<span>.</span></h2>
                  <div className="persona-photo-grid">
                    {newestFirst(photos).map(photo => (
                      <img key={photo.id} src={photo.url} alt={photo.name} />
                    ))}
                  </div>
                </section>
              )}

              {playlistUrl && (
                <section className="persona-content-section">
                  <h2>Music<span>.</span></h2>
                  <iframe
                    src={playlistUrl}
                    title="Spotify Playlist"
                    width="100%"
                    height="352"
                    style={{ border: 0, borderRadius: '14px' }}
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    loading="lazy"
                  />
                </section>
              )}

              {stories.length > 0 && (
                <section className="persona-content-section">
                  <h2>Stories<span>.</span></h2>
                  <div className="persona-story-grid">
                    {newestFirst(stories).map(story => (
                      <article className="persona-story-card" key={story.id}>
                        <h3>{story.title}</h3>
                        <p>{renderPreview(story.content, story.expanded)}</p>
                      </article>
                    ))}
                  </div>
                </section>
              )}

              {recipes.length > 0 && (
                <section className="persona-content-section">
                  <h2>Recipes<span>.</span></h2>
                  <div className="persona-story-grid">
                    {newestFirst(recipes).map(recipe => (
                      <article className="persona-story-card" key={recipe.id}>
                        <h3>{recipe.title}</h3>
                        {recipe.photos?.length > 0 && (
                          <div className="persona-recipe-photos">
                            {recipe.photos.map(photo => (
                              <img key={photo.id} src={photo.url} alt={photo.name} />
                            ))}
                          </div>
                        )}
                        <p>{renderPreview(recipe.content, recipe.expanded)}</p>
                      </article>
                    ))}
                  </div>
                </section>
              )}

              {videos.length > 0 && (
                <section className="persona-content-section">
                  <h2>Videos<span>.</span></h2>
                  <div className="persona-story-grid">
                    {newestFirst(videos).map(video => (
                      <article className="persona-story-card" key={video.id}>
                        <h3>{video.title}</h3>
                        <div className="video-player">
                          <iframe
                            src={video.url}
                            title={video.title}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            allowFullScreen
                          />
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              )}

              {achievements.length > 0 && (
                <section className="persona-content-section">
                  <h2>Achievements<span>.</span></h2>
                  <div className="persona-story-grid">
                    {newestFirst(achievements).map(achievement => (
                      <article className="persona-story-card" key={achievement.id}>
                        <img
                          className="persona-achievement-image"
                          src={achievement.photo.url}
                          alt={achievement.title}
                        />
                        <h3>{achievement.title}</h3>
                        {achievement.description && <p>{achievement.description}</p>}
                      </article>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}
        </main>

        <footer className="persona-preview-footer">
          <a href="/">persona<span>.</span></a>
          <p>Your space. Your story. Your Persona.</p>
        </footer>
      </div>
    )
  }

  // DASHBOARD EDITOR
  return (
    <div className="dashboard-page">
      <aside className="dashboard-sidebar">
        <a href="/" className="dashboard-logo">persona<span>.</span></a>

        <nav className="dashboard-menu">
          <a href="/dashboard" className="active">Overview</a>
          <a href="#content">My Content</a>
          <a href="#photos">Photos</a>
          <a href="#playlists">Playlists</a>
          <a href="#stories">Stories</a>
          <a href="#recipes">Recipes</a>
          <a href="#videos">Videos</a>
          <a href="#achievements">Achievements</a>
          <button type="button" onClick={() => setPreviewMode(true)}>
            Preview Website
          </button>
        </nav>

        <a href="/" className="dashboard-logout">Back to Home</a>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <p className="dashboard-kicker">YOUR PERSONAL SPACE</p>
            <h1>Welcome back<span>!</span></h1>
            <p>Let's make something that feels like you.</p>
          </div>
        </header>

        <section className="dashboard-preview" id="preview">
          <div>
            <p className="dashboard-kicker">YOUR PERSONA</p>
            <h2>Your personal website<span>.</span></h2>
            <p>See what your public Persona will look like.</p>
          </div>
          <button type="button" onClick={() => setPreviewMode(true)}>
            Preview Persona →
          </button>
        </section>

        {/* PROFILE */}
        <section className="dashboard-section" id="profile">
          <div className="dashboard-section-heading">
            <div>
              <p className="dashboard-kicker">THE PERSON BEHIND THE PAGE</p>
              <h2>Your Profile<span>.</span></h2>
              <p>Your account name and username identify your Persona.</p>
            </div>
          </div>

          <div className="story-input">
            <p>{realName}</p>
            <p>@{username}</p>
            <div className="recipe-photo-upload">
              <label htmlFor="profile-photo-input" className="photo-upload-button">
                <span>＋</span> Upload Profile Picture
              </label>
              <input id="profile-photo-input" type="file" accept="image/*" onChange={handleProfilePhoto} />
              {profilePhoto && (
                <img className="profile-photo-editor-preview" src={profilePhoto} alt="Profile preview" />
              )}
            </div>
          </div>
        </section>

        {/* CONTENT OVERVIEW */}
        <section className="dashboard-section" id="content">
          <div className="dashboard-section-heading">
            <div>
              <p className="dashboard-kicker">MAKE IT YOURS</p>
              <h2>Your Content<span>.</span></h2>
              <p>Everything that makes your Persona unique.</p>
            </div>
          </div>

          <div className="dashboard-features">
            {features.map(feature => (
              <div className="dashboard-feature" key={feature.title}>
                <span className="feature-icon">{feature.icon}</span>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
                <a href={feature.link} className="feature-link">Manage →</a>
              </div>
            ))}
          </div>
        </section>

        {/* PHOTOS */}
        <section className="dashboard-section" id="photos">
          <div className="dashboard-section-heading">
            <div>
              <p className="dashboard-kicker">YOUR MEMORIES</p>
              <h2>Photos & Albums<span>.</span></h2>
              <p>Bring your favorite moments into your Persona.</p>
            </div>
          </div>

          <div className="photo-upload">
            <label htmlFor="photo-upload-input" className="photo-upload-button">
              <span>＋</span> Add Photos
            </label>
            <input id="photo-upload-input" type="file" accept="image/*" multiple onChange={addPhotos} />
            <p>Select photos smaller than 1 MB each.</p>
          </div>

          {photoError && <p className="photo-error">{photoError}</p>}

          <div className="photo-size-controls">
            <span>Photo size:</span>
            {['small', 'medium', 'large'].map(size => (
              <button
                key={size}
                type="button"
                className={photoSize === size ? 'selected' : ''}
                onClick={() => setPhotoSize(size)}
              >
                {size.charAt(0).toUpperCase() + size.slice(1)}
              </button>
            ))}
          </div>

          <div className={`photo-gallery photo-gallery-${photoSize}`}>
            {photos.length === 0 ? (
              <div className="photo-empty">
                <span>📷</span>
                <h3>Your gallery starts here.</h3>
                <p>Upload some photos to see them displayed here.</p>
              </div>
            ) : (
              photos.map(photo => (
                <div className="photo-card" key={photo.id}>
                  <img src={photo.url} alt={photo.name} />
                  <div className="photo-card-info">
                    <p>{photo.name}</p>
                    <button type="button" onClick={() => removePhoto(photo.id)}>Remove</button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* PLAYLISTS */}
        <section className="dashboard-section" id="playlists">
          <div className="dashboard-section-heading">
            <div>
              <p className="dashboard-kicker">YOUR MUSIC</p>
              <h2>Spotify Playlists<span>.</span></h2>
              <p>Share the music that makes you, you.</p>
            </div>
          </div>

          <div className="playlist-input">
            <input
              type="url"
              value={spotifyLink}
              onChange={event => setSpotifyLink(event.target.value)}
              onKeyDown={event => event.key === 'Enter' && addPlaylist()}
              placeholder="Paste a Spotify playlist link..."
            />
            <button type="button" onClick={addPlaylist}>Add Playlist</button>
          </div>

          {spotifyError && <p className="playlist-error">{spotifyError}</p>}

          {playlistUrl && (
            <iframe
              src={playlistUrl}
              title="Spotify Playlist"
              width="100%"
              height="352"
              style={{ borderRadius: '12px', marginTop: '24px', border: 0 }}
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"
            />
          )}
        </section>

        {/* STORIES */}
        <section className="dashboard-section" id="stories">
          <div className="dashboard-section-heading">
            <div>
              <p className="dashboard-kicker">YOUR WORDS</p>
              <h2>Stories<span>.</span></h2>
              <p>Little pieces of your story, all in one place.</p>
            </div>
          </div>

          <div className="story-input">
            <input value={storyTitle} onChange={event => setStoryTitle(event.target.value)} placeholder="Give your story a title..." />
            <textarea value={storyContent} onChange={event => setStoryContent(event.target.value)} placeholder="Start writing your story..." rows="5" />
            <button type="button" onClick={addStory}>Add Story</button>
          </div>

          <div className="story-gallery">
            {stories.length === 0 ? (
              <div className="story-empty">
                <span>✍️</span>
                <h3>Your stories start here.</h3>
                <p>Add a story to see its title and preview appear here.</p>
              </div>
            ) : (
              stories.map(story => (
                <article className="story-card" key={story.id}>
                  <h3>{story.title}</h3>
                  <p>{renderPreview(story.content, story.expanded)}</p>
                  {story.content.trim().split(/\s+/).length > 30 && (
                    <button type="button" onClick={() => toggleStory(story.id)}>
                      {story.expanded ? 'View less' : 'View more'}
                    </button>
                  )}
                  <button type="button" onClick={() => removeStory(story.id)}>Remove</button>
                </article>
              ))
            )}
          </div>
        </section>

        {/* RECIPES */}
        <section className="dashboard-section" id="recipes">
          <div className="dashboard-section-heading">
            <div>
              <p className="dashboard-kicker">FROM YOUR KITCHEN</p>
              <h2>Recipes<span>.</span></h2>
              <p>Favorite dishes, special creations, and recipes worth sharing.</p>
            </div>
          </div>

          <div className="story-input">
            <input value={recipeTitle} onChange={event => setRecipeTitle(event.target.value)} placeholder="Give your recipe a title..." />
            <textarea value={recipeContent} onChange={event => setRecipeContent(event.target.value)} placeholder="Write your ingredients, instructions, or recipe notes..." rows="5" />

            <div className="recipe-photo-upload">
              <label htmlFor="recipe-photo-input" className="photo-upload-button">
                <span>＋</span> Add Recipe Photos
              </label>
              <input id="recipe-photo-input" type="file" accept="image/*" multiple onChange={handleRecipePhotoChange} />
              <p>{recipePhotos.length === 0 ? 'Add photos of your finished dish or cooking process.' : `${recipePhotos.length} photo(s) selected.`}</p>
              {recipePhotoError && <p className="photo-error">{recipePhotoError}</p>}
              {recipePhotos.length > 0 && (
                <div className="recipe-selected-photos">
                  {recipePhotos.map(photo => <img key={photo.id} src={photo.url} alt={photo.name} />)}
                </div>
              )}
            </div>

            <button type="button" onClick={addRecipe}>Add Recipe</button>
          </div>

          <div className="story-gallery">
            {recipes.length === 0 ? (
              <div className="story-empty">
                <span>🍳</span>
                <h3>Your recipe collection starts here.</h3>
                <p>Add a recipe and some photos to bring it to life.</p>
              </div>
            ) : (
              recipes.map(recipe => (
                <article className="story-card recipe-card" key={recipe.id}>
                  <h3>{recipe.title}</h3>
                  {recipe.photos?.length > 0 && (
                    <div className="recipe-card-photos">
                      {recipe.photos.map(photo => <img key={photo.id} src={photo.url} alt={photo.name} />)}
                    </div>
                  )}
                  <p>{renderPreview(recipe.content, recipe.expanded)}</p>
                  {recipe.content.trim().split(/\s+/).length > 30 && (
                    <button type="button" onClick={() => toggleRecipe(recipe.id)}>
                      {recipe.expanded ? 'View less' : 'View more'}
                    </button>
                  )}
                  <button type="button" onClick={() => removeRecipe(recipe.id)}>Remove</button>
                </article>
              ))
            )}
          </div>
        </section>

        {/* VIDEOS */}
        <section className="dashboard-section" id="videos">
          <div className="dashboard-section-heading">
            <div>
              <p className="dashboard-kicker">YOUR MOMENTS</p>
              <h2>Videos<span>.</span></h2>
              <p>Share videos that capture your personality and experiences.</p>
            </div>
          </div>

          <div className="story-input">
            <input value={videoTitle} onChange={event => setVideoTitle(event.target.value)} placeholder="Give your video a title..." />
            <input
              type="url"
              value={videoUrl}
              onChange={event => setVideoUrl(event.target.value)}
              onKeyDown={event => event.key === 'Enter' && addVideo()}
              placeholder="Paste a YouTube or Vimeo link..."
            />
            {videoError && <p className="playlist-error">{videoError}</p>}
            <button type="button" onClick={addVideo}>Add Video Link</button>
          </div>

          <div className="story-gallery">
            {videos.length === 0 ? (
              <div className="story-empty">
                <span>🎬</span>
                <h3>Your video collection starts here.</h3>
                <p>Add a video link to see it appear here.</p>
              </div>
            ) : (
              videos.map(video => (
                <article className="story-card video-card" key={video.id}>
                  <h3>{video.title}</h3>
                  <div className="video-player">
                    <iframe
                      src={video.url}
                      title={video.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                    />
                  </div>
                  <button type="button" onClick={() => removeVideo(video.id)}>Remove</button>
                </article>
              ))
            )}
          </div>
        </section>

        {/* ACHIEVEMENTS */}
        <section className="dashboard-section" id="achievements">
          <div className="dashboard-section-heading">
            <div>
              <p className="dashboard-kicker">MILESTONES & MOMENTS</p>
              <h2>Achievements<span>.</span></h2>
              <p>Celebrate the things you've worked hard to accomplish.</p>
            </div>
          </div>

          <div className="story-input">
            <input value={achievementTitle} onChange={event => setAchievementTitle(event.target.value)} placeholder="Give your achievement a title..." />
            <textarea value={achievementDescription} onChange={event => setAchievementDescription(event.target.value)} placeholder="Describe your achievement (50 words maximum)..." rows="3" />
            <p className="achievement-word-count">
              {achievementDescription.trim() ? achievementDescription.trim().split(/\s+/).filter(Boolean).length : 0}/50 words
            </p>

            <div className="recipe-photo-upload">
              <label htmlFor="achievement-photo-input" className="photo-upload-button">
                <span>＋</span> Upload Achievement Photo
              </label>
              <input id="achievement-photo-input" type="file" accept="image/*" onChange={handleAchievementPhoto} />
              {achievementPhoto && (
                <div className="achievement-photo-preview">
                  <img src={achievementPhoto.url} alt="Achievement preview" />
                  <button type="button" onClick={() => setAchievementPhoto(null)}>Remove Photo</button>
                </div>
              )}
            </div>

            {achievementError && <p className="photo-error">{achievementError}</p>}
            <button type="button" onClick={addAchievement}>Add Achievement</button>
          </div>

          <div className="story-gallery">
            {achievements.length === 0 ? (
              <div className="story-empty">
                <span>🏆</span>
                <h3>Your achievements start here.</h3>
                <p>Add a photo and tell the story behind your accomplishment.</p>
              </div>
            ) : (
              achievements.map(achievement => (
                <article className="story-card achievement-card" key={achievement.id}>
                  <img className="achievement-image" src={achievement.photo.url} alt={achievement.title} />
                  <h3>{achievement.title}</h3>
                  {achievement.description && <p>{achievement.description}</p>}
                  <button type="button" onClick={() => removeAchievement(achievement.id)}>Remove</button>
                </article>
              ))
            )}
          </div>
        </section>
      </main>

      {(saveStatus === 'All changes saved' || saveStatus === 'Fading out') && (
        <div className={`save-toast ${saveStatus === 'Fading out' ? 'fade-out' : ''}`}>
          <span>✓</span> All changes saved
        </div>
      )}

      {saveStatus && saveStatus !== 'All changes saved' && saveStatus !== 'Fading out' && (
        <div className="save-toast save-toast-status">
          {saveStatus}
        </div>
      )}
    </div>
  )
}

export default Dashboard