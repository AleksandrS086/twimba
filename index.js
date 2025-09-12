import { tweetsData } from './data.js'
import { v4 as uuidv4 } from 'https://jspm.dev/uuid';

document.addEventListener('click', function(e){
    if(e.target.dataset.like){
       handleLikeClick(e.target.dataset.like) 
    }
    else if(e.target.dataset.retweet){
        handleRetweetClick(e.target.dataset.retweet)
    }
    else if(e.target.dataset.reply){
        handleReplyClick(e.target.dataset.reply)
    }
    else if(e.target.id === 'tweet-btn'){
        handleTweetBtnClick()
    } 
    else if(e.target.dataset.replybtn){
        handleReplyBtnClick(e.target.dataset.replybtn)
    }
    else if(e.target.dataset.deleteTweet){
        handleTweetDeleteClick(e.target.dataset.deleteTweet)
    }
})


function handleTweetDeleteClick(tweetId){
    const index = tweetsData.findIndex(tweet => tweet.uuid === tweetId)
    if (index !== -1) {
        tweetsData.splice(index, 1)
        render()
    }
}
 
function handleLikeClick(tweetId){ 

    const targetTweetObj = tweetsData.filter(function(tweet){
        return tweet.uuid === tweetId
    })[0]

    if (targetTweetObj.isLiked){
        targetTweetObj.likes--
    }
    else{
        targetTweetObj.likes++ 
    }
    targetTweetObj.isLiked = !targetTweetObj.isLiked
    render()
}

function handleRetweetClick(tweetId){
    const targetTweetObj = tweetsData.filter(function(tweet){
        return tweet.uuid === tweetId
    })[0]
    
    if(targetTweetObj.isRetweeted){
        targetTweetObj.retweets--
    }
    else{
        targetTweetObj.retweets++
    }
    targetTweetObj.isRetweeted = !targetTweetObj.isRetweeted
    render() 
}

function handleReplyClick(replyId){
    document.getElementById(`replies-${replyId}`).classList.toggle('hidden')
}

function handleTweetBtnClick(){
    const tweetInput = document.getElementById('tweet-input')

    if(tweetInput.value){
        tweetsData.unshift({
            handle: `@Scrimba`,
            profilePic: `images/scrimbalogo.png`,
            likes: 0,
            retweets: 0,
            tweetText: tweetInput.value,
            replies: [],
            isLiked: false,
            isRetweeted: false,
            uuid: uuidv4()
        })

    render()
    tweetInput.value = ''
    }

}

function handleReplyBtnClick(tweetId){
    const input = document.getElementById(`replyinput-${tweetId}`)
    if (input) {
    
        const targetTweetObj = tweetsData.filter(function(tweet){
        return tweet.uuid === tweetId
        })[0]
        targetTweetObj.replies.unshift({
            handle: `@Scrimba`,
            profilePic: `/images/scrimbalogo.png`,
            tweetText: input.value,
        })
        render()

    } else {
        console.log('Reply input not found for tweetId:', tweetId)
    }
}

function saveToLocalStorage() {
    localStorage.setItem('tweetsData', JSON.stringify(tweetsData))
}

function loadFromLocalStorage() {
    const savedTweets = localStorage.getItem('tweetsData')
    if (savedTweets) {
        const parsedTweets = JSON.parse(savedTweets)
        // Clear the array and push saved tweets (since tweetsData is const)
        tweetsData.length = 0
        parsedTweets.forEach(tweet => tweetsData.push(tweet))
    }
}

function getFeedHtml(){
    let feedHtml = ``
    
    tweetsData.forEach(function(tweet){
        
        let likeIconClass = ''
        
        if (tweet.isLiked){
            likeIconClass = 'liked'
        }
        
        let retweetIconClass = ''
        
        if (tweet.isRetweeted){
            retweetIconClass = 'retweeted'
        }

        
        let repliesHtml = ''
        
        if(tweet.replies.length > 0){
            tweet.replies.forEach(function(reply){
                repliesHtml+=`
<div class="tweet-reply">
    <div class="tweet-inner">
        <img src="${reply.profilePic}" class="profile-pic">
        <div>
            <p class="handle">${reply.handle}</p>
            <p class="tweet-text">${reply.tweetText}</p>
        </div>
    </div>
</div>
`
            })
        }
        
          
        feedHtml += `
<div class="tweet">
    <div class="tweet-inner">
        <img src="${tweet.profilePic}" class="profile-pic">
        <div>
            <p class="handle">${tweet.handle}</p>
            <p class="tweet-text">${tweet.tweetText}</p>
            <div class="tweet-details">
                <span class="tweet-detail">
                    <i class="fa-regular fa-comment-dots"
                    data-reply="${tweet.uuid}"
                    ></i>
                    ${tweet.replies.length}
                </span>
                <span class="tweet-detail">
                    <i class="fa-solid fa-heart ${likeIconClass}"
                    data-like="${tweet.uuid}"
                    ></i>
                    ${tweet.likes}
                </span>
                <span class="tweet-detail">
                    <i class="fa-solid fa-retweet ${retweetIconClass}"
                    data-retweet="${tweet.uuid}"
                    ></i>
                    ${tweet.retweets}
                </span>
            </div>   
        </div> 
        <button class="delete-tweet-button hidden" id="deleteTweetBtn-${tweet.uuid}" data-delete-tweet="${tweet.uuid}">Delete tweet</button>           
    </div>
    <div class="hidden" id="replies-${tweet.uuid}">
        ${repliesHtml += `
            <div class="reply-window">
                <div class="tweet-inner">
                    <img src="/images/scrimbalogo.png" class="profile-pic">
                    <div>
                        <p class="handle">@Scrimba</p>
                        <input class="reply-input" id="replyinput-${tweet.uuid}" placeholder="Write your reply" />
                        <button class="reply-button" data-replybtn="${tweet.uuid}" id="replybtn">Reply</button>
                    </div>
                </div>
            </div>
        `}
    </div>   
</div>
`
   })
   return feedHtml 
}

function render(){
    document.getElementById('feed').innerHTML = getFeedHtml()
    saveToLocalStorage()
    // Show delete button for tweets by @Scrimba
    tweetsData.forEach(tweet => {
        if (tweet.handle === '@Scrimba') {
            const deleteBtn = document.getElementById(`deleteTweetBtn-${tweet.uuid}`)
            if (deleteBtn) {
                deleteBtn.classList.remove('hidden')
            }
        }
    })
}
loadFromLocalStorage()
render()

