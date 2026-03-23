# Photo Gallery Web App

A stylish web application with a login page and an interactive photo gallery with like/dislike functionality.

## 📋 Features

- **Login Page**: Simple authentication interface (demo mode - accepts any email/password)
- **Random Photo Display**: Shows random photos from an API
- **Like/Dislike System**: Rate photos and track your preferences
- **Persistent Storage**: Your stats and session are saved in browser localStorage
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Keyboard Shortcuts**: 
  - `Arrow Right` - Next photo
  - `Arrow Up` - Like photo
  - `Arrow Down` - Dislike photo

## 📁 Project Structure

```
New folder/
├── index.html    # Main HTML structure
├── styles.css    # All styling and responsive design
├── script.js     # JavaScript logic and interactions
└── README.md     # This file
```

## 🚀 Getting Started

1. **Open the Project**:
   - Simply open `index.html` in any modern web browser

2. **Login**:
   - Enter any email and password (demo mode - no actual authentication required)
   - Click "Login" to access the gallery

3. **Browse Photos**:
   - Click **Next Photo** to load a new random photo
   - Click **👍 Like** to like the current photo
   - Click **👎 Dislike** to dislike the current photo
   - View your like/dislike statistics at the bottom

4. **Logout**:
   - Click the **Logout** button to return to the login page
   - Your statistics will be saved for the next session

## 💾 Data Persistence

- **Session**: Your login email is saved in browser localStorage
- **Statistics**: Like and dislike counts are saved and persist across sessions
- All data is stored locally in your browser (no server required)

## 🎨 Technologies Used

- **HTML5**: Semantic markup
- **CSS3**: Modern styling with gradients and animations
- **JavaScript (ES6+)**: Event handling and DOM manipulation
- **Picsum Photos API**: Random photo service (no authentication needed)

## 📱 Browser Compatibility

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## 🔧 Customization

- Modify colors in `styles.css` to change the gradient backgrounds
- Update photo source in `script.js` to use a different photo API
- Add more features like photo descriptions or sharing functionality

## 💡 Notes

- This is a demo application for learning purposes
- No actual server or database is used - all data is local
- The photo API is free and doesn't require API keys
- Open browser DevTools (F12) to see localStorage content under "Application" > "Local Storage"

Enjoy exploring photos! 📸
