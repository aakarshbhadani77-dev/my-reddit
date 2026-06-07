import { useState } from "react";

const INITIAL_POSTS = [
  {
    id: 1,
    sub: "programming",
    title: "I built a full-stack app in 10 minutes using AI. Here's what I learned.",
    body: "Started with a simple MVP, iterated fast, shipped. The key insight: don't over-engineer from day one.",
    author: "fast_shipper",
    votes: 2847,
    comments: [
      { id: 1, author: "dev_guy", text: "This is the way.", votes: 312 },
      { id: 2, author: "skeptical_sam", text: "But does it scale?", votes: 88 },
      { id: 3, author: "fast_shipper", text: "Ship first, scale later.", votes: 204 },
    ],
    time: "4h",
    userVote: 0,
  },
  {
    id: 2,
    sub: "webdev",
    title: "CSS Grid vs Flexbox: A definitive 2026 guide",
    body: "After years of fighting both, here's when to use each. Spoiler: use both, stop fighting.",
    author: "css_whisperer",
    votes: 1203,
    comments: [
      { id: 1, author: "tailwind_fan", text: "Just use Tailwind lol", votes: 567 },
      { id: 2, author: "css_purist", text: "Please no.", votes: 211 },
    ],
    time: "7h",
    userVote: 0,
  },
  {
    id: 3,
    sub: "startups",
    title: "Reached $10k MRR with zero marketing spend. AMA.",
    body: "Built in public, posted consistently, let the product speak. Month 8. Still can't believe it.",
    author: "bootstrap_king",
    votes: 9412,
    comments: [
      { id: 1, author: "wannabe_founder", text: "What's the product?", votes: 890 },
      { id: 2, author: "bootstrap_king", text: "B2B SaaS for dentists lol", votes: 1204 },
      { id: 3, author: "vc_reject", text: "Dentists have money, smart niche.", votes: 444 },
    ],
    time: "12h",
    userVote: 0,
  },
  {
    id: 4,
    sub: "programming",
    title: "Hot take: comments in code are a code smell",
    body: "If you need a comment to explain what your code does, your code isn't clear enough. Write self-documenting code.",
    author: "clean_coder99",
    votes: 431,
    comments: [
      { id: 1, author: "legacy_dev", text: "Tell that to the 200k line C codebase I maintain.", votes: 2034 },
      { id: 2, author: "clean_coder99", text: "ok fair point", votes: 890 },
    ],
    time: "2h",
    userVote: 0,
  },
  {
    id: 5,
    sub: "gaming",
    title: "What's a game that absolutely destroyed you emotionally?",
    body: "For me it was Disco Elysium. Nothing has come close since.",
    author: "gamer_feels",
    votes: 5533,
    comments: [
      { id: 1, author: "hollow_knight_fan", text: "Hollow Knight. The lore.", votes: 789 },
      { id: 2, author: "journey_enjoyer", text: "Journey. No words needed.", votes: 654 },
      { id: 3, author: "tlou_crier", text: "The Last of Us Part I. I was a mess.", votes: 432 },
    ],
    time: "3h",
    userVote: 0,
  },
];

const SUBS = ["all", "programming", "webdev", "startups", "gaming"];

const fmtVotes = (n) => n >= 1000 ? `${(n / 1000).toFixed(1)}k` : n;

const SubBadge = ({ name }) => (
  <span style={{
    background: "#ff4500",
    color: "white",
    borderRadius: "3px",
    padding: "1px 7px",
    fontSize: "11px",
    fontWeight: 700,
    letterSpacing: "0.03em",
    fontFamily: "monospace",
  }}>r/{name}</span>
);

const VoteArrow = ({ dir, active, onClick }) => (
  <button onClick={onClick} style={{
    background: "none",
    border: "none",
    cursor: "pointer",
    padding: "2px 4px",
    borderRadius: "3px",
    color: active ? (dir === "up" ? "#ff4500" : "#7193ff") : "#878a8c",
    fontSize: "16px",
    lineHeight: 1,
    transition: "color 0.1s",
  }}>
    {dir === "up" ? "▲" : "▼"}
  </button>
);

export default function App() {
  const [posts, setPosts] = useState(INITIAL_POSTS);
  const [activeSub, setActiveSub] = useState("all");
  const [openPost, setOpenPost] = useState(null);
  const [sort, setSort] = useState("hot");
  const [newPostMode, setNewPostMode] = useState(false);
  const [form, setForm] = useState({ title: "", body: "", sub: "programming" });
  const [commentText, setCommentText] = useState("");
  const [searchQ, setSearchQ] = useState("");

  const vote = (postId, dir) => {
    setPosts(posts.map(p => {
      if (p.id !== postId) return p;
      const prev = p.userVote;
      const newVote = prev === dir ? 0 : dir;
      const delta = newVote - prev;
      return { ...p, votes: p.votes + delta, userVote: newVote };
    }));
    if (openPost?.id === postId) {
      setOpenPost(prev => {
        const prevVote = prev.userVote;
        const newVote = prevVote === dir ? 0 : dir;
        return { ...prev, votes: prev.votes + (newVote - prevVote), userVote: newVote };
      });
    }
  };

  const voteComment = (postId, commentId, dir) => {
    const updateComments = (comments) => comments.map(c => {
      if (c.id !== commentId) return c;
      const prev = c.userVote || 0;
      const newVote = prev === dir ? 0 : dir;
      return { ...c, votes: c.votes + (newVote - prev), userVote: newVote };
    });
    setPosts(posts.map(p => p.id !== postId ? p : { ...p, comments: updateComments(p.comments) }));
    if (openPost?.id === postId) {
      setOpenPost(prev => ({ ...prev, comments: updateComments(prev.comments) }));
    }
  };

  const submitPost = () => {
    if (!form.title.trim()) return;
    const newPost = {
      id: Date.now(),
      sub: form.sub,
      title: form.title,
      body: form.body,
      author: "you",
      votes: 1,
      comments: [],
      time: "just now",
      userVote: 1,
    };
    setPosts([newPost, ...posts]);
    setForm({ title: "", body: "", sub: "programming" });
    setNewPostMode(false);
  };

  const submitComment = () => {
    if (!commentText.trim() || !openPost) return;
    const newComment = { id: Date.now(), author: "you", text: commentText, votes: 1, userVote: 1 };
    const updated = { ...openPost, comments: [...openPost.comments, newComment] };
    setPosts(posts.map(p => p.id === openPost.id ? updated : p));
    setOpenPost(updated);
    setCommentText("");
  };

  const filtered = posts
    .filter(p => activeSub === "all" || p.sub === activeSub)
    .filter(p => !searchQ || p.title.toLowerCase().includes(searchQ.toLowerCase()))
    .sort((a, b) => sort === "hot" ? b.votes - a.votes : sort === "new" ? b.id - a.id : b.comments.length - a.comments.length);

  const styles = {
    root: {
      minHeight: "100vh",
      background: "#dae0e6",
      fontFamily: "'IBM Plex Sans', 'Helvetica Neue', Arial, sans-serif",
      color: "#1c1c1c",
    },
    header: {
      background: "white",
      borderBottom: "1px solid #edeff1",
      padding: "0 20px",
      display: "flex",
      alignItems: "center",
      gap: "16px",
      height: "48px",
      position: "sticky",
      top: 0,
      zIndex: 100,
      boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
    },
    logo: {
      display: "flex",
      alignItems: "center",
      gap: "8px",
      fontWeight: 900,
      fontSize: "18px",
      color: "#ff4500",
      cursor: "pointer",
    },
    searchBar: {
      flex: 1,
      maxWidth: "690px",
      background: "#f6f7f8",
      border: "1px solid #edeff1",
      borderRadius: "20px",
      padding: "6px 16px",
      fontSize: "14px",
      outline: "none",
      transition: "border 0.2s",
    },
    newPostBtn: {
      background: "#ff4500",
      color: "white",
      border: "none",
      borderRadius: "20px",
      padding: "6px 16px",
      fontSize: "14px",
      fontWeight: 700,
      cursor: "pointer",
      whiteSpace: "nowrap",
    },
    main: {
      maxWidth: "1100px",
      margin: "0 auto",
      padding: "20px 16px",
      display: "flex",
      gap: "24px",
    },
    feed: { flex: 1, minWidth: 0 },
    sidebar: {
      width: "312px",
      flexShrink: 0,
    },
    subNav: {
      background: "white",
      borderRadius: "4px",
      border: "1px solid #ccc",
      padding: "12px",
      marginBottom: "16px",
    },
    subBtn: (active) => ({
      background: active ? "#ff4500" : "transparent",
      color: active ? "white" : "#1c1c1c",
      border: "1px solid " + (active ? "#ff4500" : "#edeff1"),
      borderRadius: "20px",
      padding: "4px 12px",
      fontSize: "13px",
      fontWeight: 600,
      cursor: "pointer",
      margin: "2px",
    }),
    sortBar: {
      background: "white",
      borderRadius: "4px",
      border: "1px solid #ccc",
      padding: "8px 12px",
      marginBottom: "10px",
      display: "flex",
      gap: "6px",
      alignItems: "center",
    },
    sortBtn: (active) => ({
      background: active ? "#f6f7f8" : "none",
      border: "none",
      borderRadius: "20px",
      padding: "6px 12px",
      fontSize: "14px",
      fontWeight: active ? 700 : 500,
      color: active ? "#ff4500" : "#878a8c",
      cursor: "pointer",
    }),
    postCard: {
      background: "white",
      borderRadius: "4px",
      border: "1px solid #ccc",
      marginBottom: "10px",
      display: "flex",
      overflow: "hidden",
      cursor: "pointer",
      transition: "border 0.15s",
    },
    voteCol: {
      background: "#f8f9fa",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      padding: "8px 6px",
      minWidth: "40px",
      gap: "2px",
    },
    postBody: { padding: "8px 10px", flex: 1, minWidth: 0 },
    postMeta: { fontSize: "12px", color: "#878a8c", marginBottom: "4px" },
    postTitle: { fontSize: "18px", fontWeight: 700, lineHeight: 1.3, marginBottom: "4px" },
    postText: { fontSize: "14px", color: "#3c3c3c", marginBottom: "8px", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" },
    postActions: { display: "flex", gap: "12px" },
    actionBtn: {
      background: "none",
      border: "none",
      fontSize: "12px",
      color: "#878a8c",
      cursor: "pointer",
      fontWeight: 600,
      padding: "4px 8px",
      borderRadius: "2px",
    },
    voteCount: (vote) => ({
      fontSize: "12px",
      fontWeight: 700,
      color: vote === 1 ? "#ff4500" : vote === -1 ? "#7193ff" : "#1c1c1c",
    }),
    modal: {
      position: "fixed",
      inset: 0,
      background: "rgba(0,0,0,0.6)",
      zIndex: 200,
      overflowY: "auto",
      padding: "20px",
    },
    modalInner: {
      maxWidth: "740px",
      margin: "0 auto",
      background: "#dae0e6",
      borderRadius: "8px",
      overflow: "hidden",
    },
    sideCard: {
      background: "white",
      borderRadius: "4px",
      border: "1px solid #ccc",
      padding: "16px",
      marginBottom: "16px",
    },
    input: {
      width: "100%",
      border: "1px solid #edeff1",
      borderRadius: "4px",
      padding: "8px 12px",
      fontSize: "14px",
      fontFamily: "inherit",
      outline: "none",
      boxSizing: "border-box",
      background: "#f6f7f8",
    },
    textarea: {
      width: "100%",
      border: "1px solid #edeff1",
      borderRadius: "4px",
      padding: "8px 12px",
      fontSize: "14px",
      fontFamily: "inherit",
      outline: "none",
      boxSizing: "border-box",
      background: "#f6f7f8",
      resize: "vertical",
      minHeight: "80px",
    },
  };

  return (
    <div style={styles.root}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.logo} onClick={() => { setOpenPost(null); setNewPostMode(false); }}>
          <span style={{ fontSize: "24px" }}>🤖</span>
          <span>readit</span>
        </div>
        <input
          style={styles.searchBar}
          placeholder="Search posts..."
          value={searchQ}
          onChange={e => setSearchQ(e.target.value)}
        />
        <button style={styles.newPostBtn} onClick={() => { setNewPostMode(true); setOpenPost(null); }}>
          + New Post
        </button>
      </div>

      <div style={styles.main}>
        <div style={styles.feed}>
          {/* Sub nav */}
          <div style={styles.subNav}>
            <div style={{ fontSize: "11px", fontWeight: 700, color: "#878a8c", marginBottom: "6px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Communities</div>
            {SUBS.map(s => (
              <button key={s} style={styles.subBtn(activeSub === s)} onClick={() => setActiveSub(s)}>
                {s === "all" ? "🌐 All" : `r/${s}`}
              </button>
            ))}
          </div>

          {/* New post form */}
          {newPostMode && (
            <div style={{ background: "white", borderRadius: "4px", border: "1px solid #ccc", padding: "16px", marginBottom: "10px" }}>
              <div style={{ fontSize: "18px", fontWeight: 700, marginBottom: "12px" }}>Create Post</div>
              <select
                style={{ ...styles.input, marginBottom: "10px", width: "auto" }}
                value={form.sub}
                onChange={e => setForm({ ...form, sub: e.target.value })}
              >
                {SUBS.filter(s => s !== "all").map(s => <option key={s} value={s}>r/{s}</option>)}
              </select>
              <input
                style={{ ...styles.input, marginBottom: "10px" }}
                placeholder="Title *"
                value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })}
              />
              <textarea
                style={{ ...styles.textarea, marginBottom: "10px" }}
                placeholder="Text (optional)"
                value={form.body}
                onChange={e => setForm({ ...form, body: e.target.value })}
              />
              <div style={{ display: "flex", gap: "8px" }}>
                <button style={styles.newPostBtn} onClick={submitPost}>Post</button>
                <button style={{ ...styles.newPostBtn, background: "#edeff1", color: "#1c1c1c" }} onClick={() => setNewPostMode(false)}>Cancel</button>
              </div>
            </div>
          )}

          {/* Sort bar */}
          <div style={styles.sortBar}>
            <span style={{ fontSize: "12px", fontWeight: 700, color: "#878a8c", textTransform: "uppercase", letterSpacing: "0.05em" }}>Sort:</span>
            {["hot", "new", "top"].map(s => (
              <button key={s} style={styles.sortBtn(sort === s)} onClick={() => setSort(s)}>
                {s === "hot" ? "🔥" : s === "new" ? "✨" : "📈"} {s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>

          {/* Post feed */}
          {filtered.length === 0 && (
            <div style={{ background: "white", borderRadius: "4px", border: "1px solid #ccc", padding: "32px", textAlign: "center", color: "#878a8c" }}>
              No posts found. Be the first to post!
            </div>
          )}
          {filtered.map(post => (
            <div key={post.id} style={styles.postCard} onClick={() => setOpenPost(post)}>
              <div style={styles.voteCol}>
                <VoteArrow dir="up" active={post.userVote === 1} onClick={e => { e.stopPropagation(); vote(post.id, 1); }} />
                <span style={styles.voteCount(post.userVote)}>{fmtVotes(post.votes)}</span>
                <VoteArrow dir="down" active={post.userVote === -1} onClick={e => { e.stopPropagation(); vote(post.id, -1); }} />
              </div>
              <div style={styles.postBody}>
                <div style={styles.postMeta}>
                  <SubBadge name={post.sub} /> &nbsp;
                  <span>Posted by u/{post.author}</span> · <span>{post.time}</span>
                </div>
                <div style={styles.postTitle}>{post.title}</div>
                {post.body && <div style={styles.postText}>{post.body}</div>}
                <div style={styles.postActions}>
                  <button style={styles.actionBtn}>💬 {post.comments.length} Comments</button>
                  <button style={styles.actionBtn} onClick={e => e.stopPropagation()}>🔗 Share</button>
                  <button style={styles.actionBtn} onClick={e => e.stopPropagation()}>⭐ Save</button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Sidebar */}
        <div style={styles.sidebar}>
          <div style={styles.sideCard}>
            <div style={{ fontWeight: 700, fontSize: "15px", marginBottom: "8px" }}>🏠 Home</div>
            <p style={{ fontSize: "14px", color: "#3c3c3c", lineHeight: 1.5 }}>
              Your personal readit front page. Come here to check in with your communities.
            </p>
            <button style={{ ...styles.newPostBtn, width: "100%", padding: "10px", marginTop: "10px" }} onClick={() => setNewPostMode(true)}>
              Create Post
            </button>
          </div>
          <div style={styles.sideCard}>
            <div style={{ fontWeight: 700, fontSize: "15px", marginBottom: "10px" }}>Top Communities</div>
            {SUBS.filter(s => s !== "all").map((s, i) => (
              <div key={s} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid #edeff1", cursor: "pointer" }}
                onClick={() => setActiveSub(s)}>
                <span style={{ fontSize: "14px", fontWeight: 600 }}>{i + 1}. r/{s}</span>
                <span style={{ fontSize: "12px", color: "#878a8c" }}>{Math.floor(Math.random() * 500 + 100)}k members</span>
              </div>
            ))}
          </div>
          <div style={{ fontSize: "12px", color: "#878a8c", textAlign: "center" }}>
            readit · built in 10 min · MVP ✅
          </div>
        </div>
      </div>

      {/* Post modal */}
      {openPost && (
        <div style={styles.modal} onClick={() => setOpenPost(null)}>
          <div style={styles.modalInner} onClick={e => e.stopPropagation()}>
            {/* Post detail */}
            <div style={{ background: "white", borderRadius: "4px 4px 0 0" }}>
              <div style={{ display: "flex" }}>
                <div style={styles.voteCol}>
                  <VoteArrow dir="up" active={openPost.userVote === 1} onClick={() => vote(openPost.id, 1)} />
                  <span style={styles.voteCount(openPost.userVote)}>{fmtVotes(openPost.votes)}</span>
                  <VoteArrow dir="down" active={openPost.userVote === -1} onClick={() => vote(openPost.id, -1)} />
                </div>
                <div style={{ padding: "16px 16px 16px 8px", flex: 1 }}>
                  <div style={styles.postMeta}>
                    <SubBadge name={openPost.sub} /> &nbsp;
                    Posted by u/{openPost.author} · {openPost.time}
                  </div>
                  <div style={{ fontSize: "22px", fontWeight: 700, lineHeight: 1.3, marginBottom: "10px" }}>{openPost.title}</div>
                  {openPost.body && <p style={{ fontSize: "15px", lineHeight: 1.6, color: "#3c3c3c" }}>{openPost.body}</p>}
                  <div style={styles.postActions}>
                    <button style={styles.actionBtn}>💬 {openPost.comments.length} Comments</button>
                    <button style={styles.actionBtn}>🔗 Share</button>
                    <button style={styles.actionBtn}>⭐ Save</button>
                    <button style={{ ...styles.actionBtn, marginLeft: "auto" }} onClick={() => setOpenPost(null)}>✕ Close</button>
                  </div>
                </div>
              </div>
            </div>

            {/* Comment box */}
            <div style={{ background: "white", margin: "2px 0", padding: "16px" }}>
              <div style={{ fontSize: "13px", color: "#878a8c", marginBottom: "8px" }}>
                Comment as <strong style={{ color: "#1c1c1c" }}>u/you</strong>
              </div>
              <textarea
                style={{ ...styles.textarea, marginBottom: "8px" }}
                placeholder="What are your thoughts?"
                value={commentText}
                onChange={e => setCommentText(e.target.value)}
              />
              <button style={styles.newPostBtn} onClick={submitComment}>Comment</button>
            </div>

            {/* Comments list */}
            <div style={{ background: "white", marginTop: "2px", padding: "16px", borderRadius: "0 0 4px 4px" }}>
              <div style={{ fontWeight: 700, fontSize: "14px", marginBottom: "16px" }}>
                {openPost.comments.length} Comments
              </div>
              {openPost.comments.map(c => (
                <div key={c.id} style={{ borderLeft: "2px solid #edeff1", paddingLeft: "16px", marginBottom: "16px" }}>
                  <div style={{ fontSize: "12px", fontWeight: 700, marginBottom: "4px" }}>
                    u/{c.author}
                    <span style={{ fontWeight: 400, color: "#878a8c", marginLeft: "8px" }}>
                      {fmtVotes(c.votes)} points
                    </span>
                  </div>
                  <div style={{ fontSize: "14px", lineHeight: 1.5, marginBottom: "6px" }}>{c.text}</div>
                  <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                    <VoteArrow dir="up" active={(c.userVote || 0) === 1} onClick={() => voteComment(openPost.id, c.id, 1)} />
                    <span style={{ fontSize: "12px", fontWeight: 700, color: (c.userVote || 0) === 1 ? "#ff4500" : (c.userVote || 0) === -1 ? "#7193ff" : "#1c1c1c" }}>
                      {fmtVotes(c.votes)}
                    </span>
                    <VoteArrow dir="down" active={(c.userVote || 0) === -1} onClick={() => voteComment(openPost.id, c.id, -1)} />
                    <button style={styles.actionBtn}>Reply</button>
                  </div>
                </div>
              ))}
              {openPost.comments.length === 0 && (
                <div style={{ color: "#878a8c", fontSize: "14px", textAlign: "center", padding: "20px" }}>
                  No comments yet. Be the first!
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}