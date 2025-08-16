import React, { useState } from 'react'
import './App.css'

function App() {
  const [studentData, setStudentData] = useState({
    name: '',
    schoolHomework: '',
    englishReading: '',
    englishGrammar: '',
    englishCorrection: '',
    englishVocabulary: '',
    englishWriting: '',
    highlights: '',
    improvementAreas: '',
    additionalNotes: ''
  })
  
  const [feedback, setFeedback] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [apiKey, setApiKey] = useState('')
  const [aiProvider, setAiProvider] = useState('openai')

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setStudentData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const generateFeedback = async () => {
              if (!apiKey) {
       alert(`请先输入您的 ${aiProvider === 'openai' ? 'OpenAI' : 'DeepSeek'} API 密钥！`)
       return
     }

     if (!studentData.name) {
       alert('请填写学生姓名！')
       return
     }

    setIsLoading(true)
    
    try {
      // Choose between OpenAI (GPT) or DeepSeek
      const apiConfig = {
        openai: {
          url: 'https://api.openai.com/v1/chat/completions',
          model: 'gpt-3.5-turbo',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
          }
        },
        deepseek: {
          url: 'https://api.deepseek.com/v1/chat/completions',
          model: 'deepseek-chat',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
          }
        }
      }

      const config = apiConfig[aiProvider]
      
      const response = await fetch(config.url, {
        method: 'POST',
        headers: config.headers,
        body: JSON.stringify({
          model: config.model,
          messages: [
                         {
               role: 'system',
               content: '你是一位专业的教师助手，专门为中文学生生成周学习反馈。请根据学生的具体数据，按照指定格式生成温暖鼓励、专业且个性化的反馈。'
             },
                         {
               role: 'user',
                                               content: `请为${studentData.name}生成本周学习反馈，请严格按照以下格式：

                1. 开头总结一周的情况
                2. 英文作业完成情况：
                - 英文阅读完成${studentData.englishReading}篇
                - 英文语法完成${studentData.englishGrammar}篇
                - 英文改错完成${studentData.englishCorrection}篇
                - 英文词汇完成${studentData.englishVocabulary}篇
                - 英文作文完成${studentData.englishWriting}篇
                - 总结：哪几项是少于5篇，下周需要加油
                3. 其他作业完成情况：
                ${studentData.schoolHomework}
                4. 本周学习亮点：
                ${studentData.highlights}
                5. 建议下周提升方向：
                ${studentData.improvementAreas}
                6. 总结+表扬

                其他信息：${studentData.additionalNotes}

                请用中文回复，保持温暖鼓励的语气，针对具体数据给出个性化建议。请根据学生提供的亮点和提升方向进行详细阐述。`
             }
          ],
                     max_tokens: 500,
          temperature: 0.7
        })
      })

      if (!response.ok) {
        throw new Error('API request failed')
      }

      const data = await response.json()
      setFeedback(data.choices[0].message.content)
         } catch (error) {
       console.error('Error:', error)
       alert(`生成反馈失败。请检查您的 ${aiProvider === 'openai' ? 'OpenAI' : 'DeepSeek'} API 密钥并重试。`)
     } finally {
      setIsLoading(false)
    }
  }

  const resetForm = () => {
    setStudentData({
      name: '',
      schoolHomework: '',
      englishReading: '',
      englishGrammar: '',
      englishCorrection: '',
      englishVocabulary: '',
      englishWriting: '',
      highlights: '',
      improvementAreas: '',
      additionalNotes: ''
    })
    setFeedback('')
  }

  const copyToClipboardFallback = (text) => {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    
    try {
      document.execCommand('copy');
      alert('反馈已复制到剪贴板！');
    } catch (err) {
      alert('复制失败，请手动选择文本进行复制。');
    }
    
    document.body.removeChild(textArea);
  }

  return (
    <div className="app">
                 <header className="header">
             <h1>📚 学生周反馈生成器</h1>
             <p>使用AI生成个性化周学习反馈</p>
           </header>

      <main className="main">
        <div className="container">
                                           <div className="form-section">
              <h2>🔑 API 配置</h2>
             <div className="form-grid">
               <div className="input-group">
                 <label htmlFor="aiProvider">AI 提供商:</label>
                 <select
                   id="aiProvider"
                   value={aiProvider}
                   onChange={(e) => setAiProvider(e.target.value)}
                   className="input-field"
                 >
                   <option value="openai">OpenAI (GPT)</option>
                   <option value="deepseek">DeepSeek</option>
                 </select>
               </div>
               <div className="input-group">
                 <label htmlFor="apiKey">API 密钥:</label>
                 <input
                   type="password"
                   id="apiKey"
                   value={apiKey}
                   onChange={(e) => setApiKey(e.target.value)}
                   placeholder={`请输入您的 ${aiProvider === 'openai' ? 'OpenAI' : 'DeepSeek'} API 密钥`}
                   className="input-field"
                 />
               </div>
             </div>
           </div>

          <div className="form-section">
            <h2>👤 学生信息</h2>
            <div className="form-grid">
                             <div className="input-group">
                 <label htmlFor="name">学生姓名 *</label>
                 <input
                   type="text"
                   id="name"
                   name="name"
                   value={studentData.name}
                   onChange={handleInputChange}
                   placeholder="请输入学生姓名"
                   className="input-field"
                   required
                 />
               </div>

              <div className="input-group">
                <label htmlFor="schoolHomework">学校作业</label>
                <input
                  type="text"
                  id="schoolHomework"
                  name="schoolHomework"
                  value={studentData.schoolHomework}
                  onChange={handleInputChange}
                  placeholder="描述本周完成的学校作业"
                  className="input-field"
                />
              </div>

              <div className="input-group">
                <label htmlFor="englishReading">英文阅读完成篇数</label>
                <input
                  type="number"
                  id="englishReading"
                  name="englishReading"
                  value={studentData.englishReading}
                  onChange={handleInputChange}
                  placeholder="例如：5"
                  className="input-field"
                  min="0"
                />
              </div>

              <div className="input-group">
                <label htmlFor="englishGrammar">英文语法完成篇数</label>
                <input
                  type="number"
                  id="englishGrammar"
                  name="englishGrammar"
                  value={studentData.englishGrammar}
                  onChange={handleInputChange}
                  placeholder="例如：3"
                  className="input-field"
                  min="0"
                />
              </div>

              <div className="input-group">
                <label htmlFor="englishCorrection">英文改错完成篇数</label>
                <input
                  type="number"
                  id="englishCorrection"
                  name="englishCorrection"
                  value={studentData.englishCorrection}
                  onChange={handleInputChange}
                  placeholder="例如：4"
                  className="input-field"
                  min="0"
                />
              </div>

                             <div className="input-group">
                 <label htmlFor="englishVocabulary">英文词汇完成篇数</label>
                 <input
                   type="number"
                   id="englishVocabulary"
                   name="englishVocabulary"
                   value={studentData.englishVocabulary}
                   onChange={handleInputChange}
                   placeholder="例如：6"
                   className="input-field"
                   min="0"
                 />
               </div>

               <div className="input-group">
                 <label htmlFor="englishWriting">英文作文完成篇数</label>
                 <input
                   type="number"
                   id="englishWriting"
                   name="englishWriting"
                   value={studentData.englishWriting}
                   onChange={handleInputChange}
                   placeholder="例如：1"
                   className="input-field"
                   min="0"
                 />
               </div>
            </div>

            <div className="input-group full-width">
              <label htmlFor="highlights">本周学习亮点</label>
              <textarea
                id="highlights"
                name="highlights"
                value={studentData.highlights}
                onChange={handleInputChange}
                placeholder="描述学生本周的学习亮点、进步或成就..."
                className="textarea-field"
                rows="3"
              />
            </div>

            <div className="input-group full-width">
              <label htmlFor="improvementAreas">建议下周提升方向</label>
              <textarea
                id="improvementAreas"
                name="improvementAreas"
                value={studentData.improvementAreas}
                onChange={handleInputChange}
                placeholder="描述学生下周需要重点提升的方面..."
                className="textarea-field"
                rows="3"
              />
            </div>

            <div className="input-group full-width">
              <label htmlFor="additionalNotes">其他备注</label>
              <textarea
                id="additionalNotes"
                name="additionalNotes"
                value={studentData.additionalNotes}
                onChange={handleInputChange}
                placeholder="其他观察、挑战或成就..."
                className="textarea-field"
                rows="3"
              />
            </div>

            <div className="button-group">
              <button
                onClick={generateFeedback}
                disabled={isLoading}
                className="btn btn-primary"
              >
                {isLoading ? '🔄 生成中...' : '🚀 生成反馈'}
              </button>
              <button onClick={resetForm} className="btn btn-secondary">
                🔄 重置表单
              </button>
            </div>
          </div>

          {feedback && (
            <div className="feedback-section">
              <h2>💬 生成的反馈</h2>
              <div className="feedback-content">
                <p>{feedback}</p>
              </div>
              <button
                onClick={() => {
                  try {
                    if (navigator.clipboard && window.isSecureContext) {
                      navigator.clipboard.writeText(feedback).then(() => {
                        alert('反馈已复制到剪贴板！');
                      }).catch(() => {
                        // Fallback for older browsers
                        copyToClipboardFallback(feedback);
                      });
                    } else {
                      // Fallback for non-HTTPS or older browsers
                      copyToClipboardFallback(feedback);
                    }
                  } catch (error) {
                    copyToClipboardFallback(feedback);
                  }
                }}
                className="btn btn-outline"
              >
                📋 复制到剪贴板
              </button>
            </div>
          )}
        </div>
      </main>

      <footer className="footer">
        <p>使用 React + AI 构建 • 学生周反馈生成器</p>
      </footer>
    </div>
  )
}

export default App
