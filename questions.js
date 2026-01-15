var questions = []
var i = 0
var count = 0
var score = 0
var Ansgiven = [] // Store answers given by the user
var previousQuestionIndex = null // Track the previously displayed question
var topicName = '' // Variable to store the topic name
const submitSound = document.getElementById('submit-sound')

const uniqueKey = 'SE6_X,Y Relation Tables'

// Helper function to save data in local storage under the unique key
function saveToLocalStorage (key, value) {
  let storageData = JSON.parse(localStorage.getItem(uniqueKey)) || {}
  storageData[key] = value
  localStorage.setItem(uniqueKey, JSON.stringify(storageData))
}

// Helper function to get data from local storage under the unique key
function getFromLocalStorage (key) {
  let storageData = JSON.parse(localStorage.getItem(uniqueKey)) || {}
  return storageData[key]
}

// Fetch the questions from the JSON file
fetch('questions.json')
  .then(response => response.json())
  .then(data => {
    // Get the selected topic from the URL
    const urlParams = new URLSearchParams(window.location.search)
    topicName = urlParams.get('topic') // Store topic name for later use

    // Find the questions for the selected topic
    const selectedTopic = data.topics.find(t => t.heading === topicName)

    if (selectedTopic) {
      questions = selectedTopic.questions // Access the questions array for the selected topic
      count = questions.length

      // Store total number of questions
      saveToLocalStorage(topicName + '_totalQuestions', count)

      // Load the heading from the selected topic
      document.getElementById('heading').innerText = topicName || 'PS' // Set default heading if not provided
      loadButtons()
      loadQuestion(i)

      // Store topics in local storage for the results page
      const topics = JSON.parse(localStorage.getItem('topics')) || []
      if (!topics.find(t => t.heading === topicName)) {
        topics.push(selectedTopic)
        saveToLocalStorage('topics', topics)
      }
    } else {
      document.getElementById('heading').innerText = 'Topic not found'
      document.getElementById('buttonContainer').innerHTML =
        'No questions available for this topic.'
    }
  })

function loadButtons () {
  var buttonContainer = document.getElementById('buttonContainer')
  buttonContainer.innerHTML = '' // Clear previous buttons
  for (var j = 0; j < questions.length; j++) {
    var btn = document.createElement('button')
    btn.className = 'btnButton btn smallbtn'
    btn.innerHTML = 'Q' + (j + 1)
    btn.setAttribute('onclick', 'abc(' + (j + 1) + ')')

    // Check if the topic has been completed and disable the button if necessary
    if (getFromLocalStorage(topicName + '_completed')) {
      btn.classList.add('disabled-btn')
      btn.disabled = true
    }

    buttonContainer.appendChild(btn)
  }
  // Update button styles based on answered questions
  updateButtonStyles()
}
//////////////for rendering fraction inputs//////////////////

function renderQuestionText (questionParts, questionElement) {
  questionElement.innerHTML = '' // Clear old content

  questionParts.forEach(part => {
    if (typeof part === 'string') {
      // Create a temporary div to parse HTML content
      const tempDiv = document.createElement('div')
      tempDiv.innerHTML = part

      // If the string contains HTML tags, append as HTML
      if (part.includes('<') && part.includes('>')) {
        // Append all child nodes from the temporary div
        while (tempDiv.firstChild) {
          questionElement.appendChild(tempDiv.firstChild)
        }
      } else {
        // Plain text, append as text node
        questionElement.appendChild(document.createTextNode(part))
      }
    } else if (part.fraction) {
      const { whole, numerator, denominator } = part.fraction

      const span = document.createElement('span')
      span.className = 'mixed-fraction'

      if (whole !== undefined && whole !== '') {
        span.innerHTML = `
          <span class="whole">${whole}</span>
          <span class="fraction">
            <span class="numerator">${numerator}</span>
            <span class="denominator">${denominator}</span>
          </span>
        `
      } else {
        // Simple fraction only
        span.innerHTML = `
            <span class="whole">&nbsp;</span>

          <span class="fraction">
            <span class="numerator">${numerator}</span>
            <span class="denominator">${denominator}</span>
          </span>
        `
      }
      questionElement.appendChild(span)
    }
  })
}

function loadQuestion (index) {
  var randomQuestion = questions[index]

  if (!randomQuestion) {
    console.error('No question found at index:', index)
    return
  }

  // Set question text
  var questionElement = document.getElementById('question')

  // Display question image in picdiv
  var picDiv = document.getElementById('picdiv')
  picDiv.innerHTML = '' // Clear previous content

  if (randomQuestion.image) {
    const element = document.querySelector('.question-image-area')
    element.style.display = 'block'
    picDiv.style.display = 'flex'
    const questionQuentent = document.querySelector('.question-content')
    questionQuentent.style.display = 'flex'
    var questionImage = document.createElement('img')
    questionImage.src = randomQuestion.image
    questionImage.alt = 'Question Image'
    questionImage.style.maxWidth = '500px'
    questionImage.style.maxHeight = '250px'
    questionImage.style.objectFit = 'contain'
    questionImage.style.borderRadius = '8px'
    picDiv.appendChild(questionImage)
  } else {
    // Display placeholder text if no image
    picDiv.style.display = 'none'
    const element = document.querySelector('.question-image-area')
    element.style.display = 'none'

    const questionQuentent = document.querySelector('.question-content')
    questionQuentent.style.display = 'block'
  }

  // Check if there is a sound associated with the question
  if (randomQuestion.questionSound) {
    var soundButton = document.createElement('button')
    soundButton.className = 'btn btn-sound'
    soundButton.innerText = '🔊 Play Sound'
    soundButton.onclick = function () {
      var sound = new Audio(randomQuestion.questionSound)
      sound.play()
    }
    questionElement.appendChild(soundButton)
  }

  // FIXED: Always display the question text first
  if (Array.isArray(randomQuestion.question)) {
    renderQuestionText(randomQuestion.question, questionElement)
  } else {
    questionElement.innerHTML = randomQuestion.question
  }

  // Get options element
  var optionsElement = document.getElementById('options')
  optionsElement.innerHTML = '' // Clear existing options

  // Check if this question has input fields instead of options
  if (randomQuestion.input && Array.isArray(randomQuestion.input)) {
    // Handle input type questions
    loadInputQuestion(randomQuestion, optionsElement, index)
  } else if (randomQuestion.options) {
    // Handle regular option-based questions
    loadOptionQuestion(randomQuestion, optionsElement, index)
  }

  // Update button visibility based on whether an answer is selected
  updateButtonVisibility()
  // Update button styles
  updateButtonStyles()
  // Update the Next button or Submit Answers button
  updateButtonText()
}

function loadInputQuestion(randomQuestion, optionsElement, index) {
  // Check if this should be a table-based input question
  if (randomQuestion.tableStructure || randomQuestion.displayType === 'table') {
    loadTableInputQuestion(randomQuestion, optionsElement, index);
    return;
  }
  
  // Original inline input code (keep existing implementation)
  optionsElement.innerHTML = '';
  optionsElement.style.display = 'flex';
  optionsElement.style.flexDirection = 'column';
  optionsElement.style.alignItems = 'center';
  optionsElement.classList.add('input-question');

  var questionContainer = document.createElement('div');
  questionContainer.className = 'question-container';
  questionContainer.style.display = 'inline-block';
  questionContainer.style.fontSize = '1.5em';
  questionContainer.style.textAlign = 'center';

  let inputIndex = 0;

  if (Array.isArray(randomQuestion.question)) {
    randomQuestion.question.forEach(part => {
      if (typeof part === 'string') {
        let tempDiv = document.createElement('div');
        tempDiv.innerHTML = part;
        let content = tempDiv.innerHTML;
        
        while (content.includes('______') && inputIndex < randomQuestion.input.length) {
          content = content.replace('______', `<input type="text" class="answer-input inline-input" data-input-index="${inputIndex}" />`);
          inputIndex++;
        }
        
        let span = document.createElement('span');
        span.innerHTML = content;
        questionContainer.appendChild(span);
        
      } else if (part.fraction) {
        const { whole, numerator, denominator } = part.fraction;
        const span = document.createElement('span');
        span.className = 'mixed-fraction';

        if (whole !== undefined && whole !== '') {
          if (whole === '______') {
            span.innerHTML = `<input type="text" class="answer-input inline-input fraction-input" data-input-index="${inputIndex}" />`;
            inputIndex++;
          } else {
            span.innerHTML = `<span class="whole">${whole}</span>`;
          }
        }

        let fractionHTML = '<span class="fraction">';
        
        if (numerator === '______') {
          fractionHTML += `<span class="numerator"><input type="text" class="answer-input inline-input fraction-input" data-input-index="${inputIndex}" /></span>`;
          inputIndex++;
        } else {
          fractionHTML += `<span class="numerator">${numerator}</span>`;
        }
        
        if (denominator === '______') {
          fractionHTML += `<span class="denominator"><input type="text" class="answer-input inline-input fraction-input" data-input-index="${inputIndex}" /></span>`;
          inputIndex++;
        } else {
          fractionHTML += `<span class="denominator">${denominator}</span>`;
        }
        
        fractionHTML += '</span>';
        span.innerHTML += fractionHTML;
        questionContainer.appendChild(span);
      }
    });
  } else {
    let content = randomQuestion.question;
    
    while (content.includes('______') && inputIndex < randomQuestion.input.length) {
      content = content.replace('______', `<input type="text" class="answer-input inline-input" data-input-index="${inputIndex}" />`);
      inputIndex++;
    }
    
    questionContainer.innerHTML = content;
  }

  setTimeout(() => {
    let inputs = questionContainer.querySelectorAll('.answer-input');
    inputs.forEach(input => {
      input.style.padding = '2px 5px';
      input.style.fontSize = '1em';
      input.style.borderTop = 'none';
      input.style.borderRight = 'none';
      input.style.borderLeft = 'none';
      input.style.borderBottom = '3px solid #333';
      input.style.textAlign = 'center';
      input.style.width = '60px';
      input.style.maxWidth = '60px';
      input.style.display = 'inline-block';
      input.style.margin = '0 2px';
      input.style.backgroundColor = 'white';
      
      if (input.classList.contains('fraction-input')) {
        input.style.width = '40px';
        input.style.maxWidth = '40px';
      }
      
      input.addEventListener('input', function() {
        handleInputAnswerChange();
      });
    });
  }, 0);

  optionsElement.appendChild(questionContainer);

  var previouslyEntered = Ansgiven[index];
  if (previouslyEntered && Array.isArray(previouslyEntered)) {
    setTimeout(() => {
      let inputs = questionContainer.querySelectorAll('.answer-input');
      inputs.forEach((input, idx) => {
        if (previouslyEntered[idx] !== undefined) {
          input.value = previouslyEntered[idx];
        }
      });
    }, 10);
  }
}

// Remove the old helper functions since we're not using them anymore

// NEW HELPER FUNCTION: Process string with embedded inputs
function processStringWithInputs(text, container, inputFields, startInputIndex) {
  // Split by "______" but keep track of positions
  let parts = text.split('______');
  let inputIndex = startInputIndex;
  
  parts.forEach((textPart, idx) => {
    if (textPart) {
      // Create a span for the text part
      let textSpan = document.createElement('span');
      textSpan.innerHTML = textPart;
      container.appendChild(textSpan);
    }
    
    // Add input field if this isn't the last part
    if (idx < parts.length - 1 && inputIndex < inputFields.length) {
      let inputElement = createInputElement(inputFields[inputIndex]);
      container.appendChild(inputElement);
      inputIndex++;
    }
  });
}

// Helper function to create input element (keeping your existing function)
function createInputElement(inputField) {
  let inputElement = document.createElement('input');
  inputElement.type = 'text';
  inputElement.className = 'answer-input';
  inputElement.style.padding = '0px';
  inputElement.style.fontSize = '1em';
  inputElement.style.borderTop = 'none';
  inputElement.style.borderRight = 'none';
  inputElement.style.borderLeft = 'none';
  inputElement.style.borderBottom = '3px solid';
  inputElement.style.textAlign = 'center';
  inputElement.style.width = '200px';
  inputElement.style.maxWidth = '65px';

  // Event listener to capture changes
  inputElement.addEventListener('input', function() {
    handleInputAnswerChange();
  });

  return inputElement;
}


function loadOptionQuestion (randomQuestion, optionsElement, index) {
  // Check if any option has an image
  var hasImageOptions = randomQuestion.options.some(option => option.image)
  var hasTextOnlyOptions = randomQuestion.options.every(option => !option.image)

  // Apply layout based on content
  if (hasImageOptions) {
    optionsElement.style.display = 'grid'
    optionsElement.style.gridTemplateColumns = 'repeat(2, 1fr)' // Two columns per row
    optionsElement.style.gap = '1rem' // Space between grid items
    optionsElement.style.justifyContent = 'center'
    optionsElement.classList.remove('text-only')
  } else if (hasTextOnlyOptions) {
    optionsElement.classList.add('text-only')
    optionsElement.classList.remove('input-question')
  }

  var selectedLi = null
  var defaultBackgroundColor = '#699e19'

  // Iterate through the options and display them
  randomQuestion.options.forEach(function (option, idx) {
    var li = document.createElement('li')
    li.classList.add('option-container')
    li.setAttribute('onclick', 'optionContainer()')
    li.onclick = function () {
      // If there is already a selected li, remove its style
      if (selectedLi) {
        selectedLi.style.border = ''
      }

      // Add the border to the clicked li
      // li.style.border = "3px solid #007bff";
      // li.style.borderRadius = "8px";

      // Update the selectedLi variable to the currently clicked li
      selectedLi = li
    }

    // Create the radio button for the option
    var radioButton = document.createElement('input')
    radioButton.type = 'radio'
    radioButton.name = 'answer'
    radioButton.value = idx
    radioButton.style.display = 'none' // Hide the radio button

    if (option.image) {
      // Create the image element for the option
      var optionWithImage = document.getElementById('options')
      optionWithImage.style.gap = '1rem'
      var optionImage = document.createElement('img')
      optionImage.src = option.image
      optionImage.alt = 'Option Image'
      optionImage.style.width = '95%'
      optionImage.style.maxWidth = '250px'
      optionImage.style.height = 'auto'
      // optionImage.style.borderRadius = "12px";
      optionImage.style.cursor = 'pointer'

      optionImage.onclick = function () {
        radioButton.checked = true
        optionImage.style.border = '3px solid #007bff'
        handleAnswerChange() // Call the answer change handler
      }

      optionImage.onmouseover = function () {
        if (option.sound) {
          playOptionSound(option.sound)
        }
      }

      optionImage.onmouseout = function () {
        if (!radioButton.checked) {
          optionImage.style.border = 'none'
        }
      }

      // Append the image to the list item
      li.appendChild(optionImage)
    } else {
      var selectedButton = null
      var defaultBackgroundColor = '#699e19'

      var optionWithText = document.getElementById('options')
      optionWithText.style.display = 'grid'
      // optionWithText.style.flexDirection = "column";

      var optionTextButton = document.createElement('button')

      optionTextButton.className = 'btnOption'
      // optionTextButton.innerHTML = option.text

      //////////////// for Inserting fraction in options ///////////////
      if (option.fraction) {
        const { whole, numerator, denominator } = option.fraction
        optionTextButton.innerHTML = `
    <span class="mixed-fraction">
      <span class="whole">${whole}</span>
      <span class="fraction">
        <span class="numerator">${numerator}</span>
        <span class="denominator">${denominator}</span>
      </span>
    </span>
  `
      } else {
        optionTextButton.innerHTML = option.text
      }
      // optionTextButton.style.marginBottom = "20px";
      optionTextButton.onclick = function () {
        radioButton.checked = true // Select the corresponding radio button

        // Reset all option buttons
        var allOptionButtons = document.querySelectorAll('.btnOption')
        allOptionButtons.forEach(btn => {
          btn.style.backgroundColor = ''
          btn.style.border = ''
        })

        // Highlight selected button
        optionTextButton.style.backgroundColor = '#e3f2fd'
        optionTextButton.style.border = '2px solid #007bff'
        optionTextButton.style.color = 'black'

        selectedButton = optionTextButton
        handleAnswerChange() // Call the answer change handler
      }

      // Append the text button to the list item
      li.appendChild(optionTextButton)
    }

    // Append the radio button to the list item
    li.appendChild(radioButton)

    // Append the list item to the options container
    optionsElement.appendChild(li)
  })

  // Restore previously selected answer if exists
  var previouslySelected = Ansgiven[index]
  if (previouslySelected !== null && previouslySelected !== undefined) {
    var previouslySelectedElement = optionsElement.querySelector(
      'input[name="answer"][value="' + previouslySelected + '"]'
    )
    if (previouslySelectedElement) {
      previouslySelectedElement.checked = true

      // Find the corresponding button or image based on the index
      var previouslySelectedLi = previouslySelectedElement.closest('li')

      // Apply styling to the previously selected option
      if (previouslySelectedLi) {
        previouslySelectedLi.style.border = '3px solid #007bff'
        previouslySelectedLi.style.borderRadius = '8px'
        selectedLi = previouslySelectedLi // Update selectedLi with the previously selected element

        // If it's a text option, highlight the button
        var textButton = previouslySelectedLi.querySelector('.btnOption')
        if (textButton) {
          textButton.style.backgroundColor = '#e3f2fd'
          textButton.style.border = '2px solid #007bff'
          textButton.style.color = 'black'
        }
      }
    }
  }
}
// Add this new function to handle table-based input questions
// Add this new function to handle table-based input questions
function loadTableInputQuestion(randomQuestion, optionsElement, index) {
  // Clear existing content
  optionsElement.innerHTML = '';
  optionsElement.style.display = 'flex';
  optionsElement.style.flexDirection = 'column';
  optionsElement.style.alignItems = 'center';
  optionsElement.classList.add('table-input-question');

  // Create table container
  var tableContainer = document.createElement('div');
  tableContainer.className = 'table-container';
  tableContainer.style.marginTop = '20px';

  // Create table element
  var table = document.createElement('table');
  table.className = 'input-table';
  table.style.borderCollapse = 'collapse';
  table.style.margin = '0 auto';
  table.style.fontSize = '1.2em';

  // Check if the question has tableStructure property
  if (randomQuestion.tableStructure) {
    // Use custom table structure from question
    createCustomTable(table, randomQuestion, index);
  } else {
    // Default table structure (like your algebra example)
    createDefaultTable(table, randomQuestion, index);
  }

  tableContainer.appendChild(table);
  optionsElement.appendChild(tableContainer);

  // Restore previous answers
  restoreTableAnswers(index, table);
}

function createCustomTable(table, randomQuestion, index) {
  var structure = randomQuestion.tableStructure;
  var inputIndex = 0;

  structure.forEach(function(rowData, rowIndex) {
    var row = document.createElement('tr');
    
    rowData.forEach(function(cellData, colIndex) {
      var cell = document.createElement(rowIndex === 0 ? 'th' : 'td');
      cell.style.border = '2px solid #333';
      cell.style.padding = '12px 20px';
      cell.style.textAlign = 'center';
      cell.style.minWidth = '80px';
      
      if (rowIndex === 0) {
        // Header row styling
        cell.style.backgroundColor = '#f5f5f5';
        cell.style.fontWeight = 'bold';
      }

      if (cellData === 'INPUT' || cellData === '______') {
        // Create input field
        var input = document.createElement('input');
        input.type = 'text';
        input.className = 'table-answer-input';
        input.style.width = '60px';
        input.style.padding = '8px';
        input.style.textAlign = 'center';
        input.style.border = '2px solid #007bff';
        input.style.borderRadius = '4px';
        input.style.fontSize = '1em';
        input.style.backgroundColor = '#fff';
        input.setAttribute('data-input-index', inputIndex);
        
        input.addEventListener('input', function() {
          handleInputAnswerChange();
        });
        
        cell.appendChild(input);
        inputIndex++;
      } else {
        // Regular text cell
        cell.innerHTML = cellData;
      }
      
      row.appendChild(cell);
    });
    
    table.appendChild(row);
  });
}

function createDefaultTable(table, randomQuestion, index) {
  // Create a default 2-row table structure
  var inputIndex = 0;
  
  // Determine number of columns based on input array length
  var numCols = randomQuestion.input ? randomQuestion.input.length : 4;
  
  // Create header row (x values)
  var headerRow = document.createElement('tr');
  var xHeaderCell = document.createElement('th');
  xHeaderCell.innerHTML = 'x';
  xHeaderCell.style.border = '2px solid #333';
  xHeaderCell.style.padding = '12px 20px';
  xHeaderCell.style.backgroundColor = '#f5f5f5';
  xHeaderCell.style.fontWeight = 'bold';
  xHeaderCell.style.textAlign = 'center';
  headerRow.appendChild(xHeaderCell);
  
  // Add x value cells
  for (var i = 0; i < numCols; i++) {
    var cell = document.createElement('th');
    cell.style.border = '2px solid #333';
    cell.style.padding = '12px 20px';
    cell.style.backgroundColor = '#f5f5f5';
    cell.style.fontWeight = 'bold';
    cell.style.textAlign = 'center';
    cell.style.minWidth = '80px';
    
    // You can customize these values or get them from question data
    var xValues = ['3', '7', '12', '20'];
    cell.innerHTML = xValues[i] || (i + 1);
    headerRow.appendChild(cell);
  }
  table.appendChild(headerRow);
  
  // Create y values row
  var yRow = document.createElement('tr');
  var yHeaderCell = document.createElement('th');
  yHeaderCell.innerHTML = 'y';
  yHeaderCell.style.border = '2px solid #333';
  yHeaderCell.style.padding = '12px 20px';
  yHeaderCell.style.backgroundColor = '#f5f5f5';
  yHeaderCell.style.fontWeight = 'bold';
  yHeaderCell.style.textAlign = 'center';
  yRow.appendChild(yHeaderCell);
  
  // Add input cells for y values
  for (var i = 0; i < numCols; i++) {
    var cell = document.createElement('td');
    cell.style.border = '2px solid #333';
    cell.style.padding = '12px 20px';
    cell.style.textAlign = 'center';
    cell.style.minWidth = '80px';
    
    if (i === 0) {
      // First cell might have a pre-filled value
      cell.innerHTML = '1';
    } else {
      // Create input field
      var input = document.createElement('input');
      input.type = 'text';
      input.className = 'table-answer-input';
      input.style.width = '60px';
      input.style.padding = '8px';
      input.style.textAlign = 'center';
      input.style.border = '2px solid #007bff';
      input.style.borderRadius = '4px';
      input.style.fontSize = '1em';
      input.style.backgroundColor = '#fff';
      input.setAttribute('data-input-index', inputIndex);
      
      input.addEventListener('input', function() {
        handleInputAnswerChange();
      });
      
      cell.appendChild(input);
      inputIndex++;
    }
    
    yRow.appendChild(cell);
  }
  table.appendChild(yRow);
}

function restoreTableAnswers(index, table) {
  var previouslyEntered = Ansgiven[index];
  if (previouslyEntered && Array.isArray(previouslyEntered)) {
    setTimeout(() => {
      var inputs = table.querySelectorAll('.table-answer-input');
      inputs.forEach((input, idx) => {
        if (previouslyEntered[idx] !== undefined) {
          input.value = previouslyEntered[idx];
        }
      });
    }, 10);
  }
}

function createCustomTable(table, randomQuestion, index) {
  var structure = randomQuestion.tableStructure;
  var inputIndex = 0;

  structure.forEach(function(rowData, rowIndex) {
    var row = document.createElement('tr');
    
    rowData.forEach(function(cellData, colIndex) {
      var cell = document.createElement(rowIndex === 0 ? 'th' : 'td');
      cell.style.border = '2px solid #333';
      cell.style.padding = '12px 20px';
      cell.style.textAlign = 'center';
      cell.style.minWidth = '80px';
      
      if (rowIndex === 0) {
        // Header row styling
        cell.style.backgroundColor = '#f5f5f5';
        cell.style.fontWeight = 'bold';
      }

      if (cellData === 'INPUT' || cellData === '______') {
        // Create input field
        var input = document.createElement('input');
        input.type = 'text';
        input.className = 'table-answer-input';
        input.style.width = '60px';
        input.style.padding = '8px';
        input.style.textAlign = 'center';
        input.style.border = '2px solid #007bff';
        input.style.borderRadius = '4px';
        input.style.fontSize = '1em';
        input.style.backgroundColor = '#fff';
        input.setAttribute('data-input-index', inputIndex);
        
        input.addEventListener('input', function() {
          handleInputAnswerChange();
        });
        
        cell.appendChild(input);
        inputIndex++;
      } else {
        // Regular text cell
        cell.innerHTML = cellData;
      }
      
      row.appendChild(cell);
    });
    
    table.appendChild(row);
  });
}

function createDefaultTable(table, randomQuestion, index) {
  // Create a default 2-row table structure
  var inputIndex = 0;
  
  // Determine number of columns based on input array length
  var numCols = randomQuestion.input ? randomQuestion.input.length : 4;
  
  // Create header row (x values)
  var headerRow = document.createElement('tr');
  var xHeaderCell = document.createElement('th');
  xHeaderCell.innerHTML = 'x';
  xHeaderCell.style.border = '2px solid #333';
  xHeaderCell.style.padding = '12px 20px';
  xHeaderCell.style.backgroundColor = '#f5f5f5';
  xHeaderCell.style.fontWeight = 'bold';
  xHeaderCell.style.textAlign = 'center';
  headerRow.appendChild(xHeaderCell);
  
  // Add x value cells
  for (var i = 0; i < numCols; i++) {
    var cell = document.createElement('th');
    cell.style.border = '2px solid #333';
    cell.style.padding = '12px 20px';
    cell.style.backgroundColor = '#f5f5f5';
    cell.style.fontWeight = 'bold';
    cell.style.textAlign = 'center';
    cell.style.minWidth = '80px';
    
    // You can customize these values or get them from question data
    var xValues = ['3', '7', '12', '20'];
    cell.innerHTML = xValues[i] || (i + 1);
    headerRow.appendChild(cell);
  }
  table.appendChild(headerRow);
  
  // Create y values row
  var yRow = document.createElement('tr');
  var yHeaderCell = document.createElement('th');
  yHeaderCell.innerHTML = 'y';
  yHeaderCell.style.border = '2px solid #333';
  yHeaderCell.style.padding = '12px 20px';
  yHeaderCell.style.backgroundColor = '#f5f5f5';
  yHeaderCell.style.fontWeight = 'bold';
  yHeaderCell.style.textAlign = 'center';
  yRow.appendChild(yHeaderCell);
  
  // Add input cells for y values
  for (var i = 0; i < numCols; i++) {
    var cell = document.createElement('td');
    cell.style.border = '2px solid #333';
    cell.style.padding = '12px 20px';
    cell.style.textAlign = 'center';
    cell.style.minWidth = '80px';
    
    if (i === 0) {
      // First cell might have a pre-filled value
      cell.innerHTML = '1';
    } else {
      // Create input field
      var input = document.createElement('input');
      input.type = 'text';
      input.className = 'table-answer-input';
      input.style.width = '60px';
      input.style.padding = '8px';
      input.style.textAlign = 'center';
      input.style.border = '2px solid #007bff';
      input.style.borderRadius = '4px';
      input.style.fontSize = '1em';
      input.style.backgroundColor = '#fff';
      input.setAttribute('data-input-index', inputIndex);
      
      input.addEventListener('input', function() {
        handleInputAnswerChange();
      });
      
      cell.appendChild(input);
      inputIndex++;
    }
    
    yRow.appendChild(cell);
  }
  table.appendChild(yRow);
}

function restoreTableAnswers(index, table) {
  var previouslyEntered = Ansgiven[index];
  if (previouslyEntered && Array.isArray(previouslyEntered)) {
    setTimeout(() => {
      var inputs = table.querySelectorAll('.table-answer-input');
      inputs.forEach((input, idx) => {
        if (previouslyEntered[idx] !== undefined) {
          input.value = previouslyEntered[idx];
        }
      });
    }, 10);
  }
}

function handleInputAnswerChange() {
  document.getElementById('subbtn').style.display = 'inline-block';
  document.getElementById('nextbtn').style.display = 'none';
}

function playOptionSound (option) {
  var sound = new Audio(option)
  sound.play()
}

function capitalizeFirstLetter (string) {
  return string.charAt(0).toUpperCase() + string.slice(1)
}

function getOptionLabel (option) {
  if (option.endsWith && option.endsWith('.mp3')) {
    var label = option.split('/').pop().replace('.mp3', '')
    return capitalizeFirstLetter(label)
  }
  return option.text || option
}

function handleAnswerChange () {
  // Show the Submit Answer button and hide the Next button when an answer is selected
  document.getElementById('subbtn').style.display = 'inline-block'
  document.getElementById('nextbtn').style.display = 'none'
}

function newques () {
  // Save the answer for the current question
  saveCurrentAnswer()

  if (i === count - 1) {
    document.getElementById('questiondiv').style.textAlign = 'center'

    // Display results
    displayResults()

    // Hide buttonContainer
    document.getElementById('buttonContainer').style.display = 'none'
  } else {
    // Move to the next question
    i++
    loadQuestion(i)
    document.getElementById('result').innerHTML = ''
    document.getElementById('subbtn').style.display = 'inline-block'
    document.getElementById('nextbtn').style.display = 'none'

    // Update button visibility and styles
    updateButtonVisibility()
    updateButtonStyles()
  }
}

// Save the answer for the current question
function saveCurrentAnswer() {
  var currentQuestion = questions[i];

  if (currentQuestion.input && Array.isArray(currentQuestion.input)) {
    // Handle both table and inline input type questions
    var inputs = document.querySelectorAll('.answer-input, .table-answer-input');
    var inputAnswers = [];
    var hasAnswer = false;

    inputs.forEach(function(input) {
      var value = input.value.trim();
      inputAnswers.push(value);
      if (value !== '') {
        hasAnswer = true;
      }
    });

    Ansgiven[i] = hasAnswer ? inputAnswers : null;
  } else {
    // Handle regular option-based questions
    var selectedAnswer = document.querySelector('input[name="answer"]:checked');
    if (selectedAnswer) {
      Ansgiven[i] = parseInt(selectedAnswer.value);
    } else {
      Ansgiven[i] = null;
    }
  }

  console.log('score', score);
  saveToLocalStorage('Ansgiven', Ansgiven);
}

// Add this helper function at the top of your file, after the existing helper functions
// Replace the existing formatFractionForDisplay function with this updated version
function formatFractionForDisplay(option) {
  if (option && option.fraction) {
    const { whole, numerator, denominator } = option.fraction;
    
    // Create HTML structure for visual fraction display
    let fractionHTML = '<span class="display-fraction">';
    
    if (whole !== undefined && whole !== '' && whole !== null) {
      // Mixed fraction: whole number + fraction
      fractionHTML += `
        <span class="whole-part">${whole}</span>
        <span class="fraction-part">
          <span class="numerator">${numerator}</span>
         
          <span class="denominator">${denominator}</span>
        </span>
      `;
    } else {
      // Simple fraction only
      fractionHTML += `
        <span class="fraction-part">
          <span class="numerator">${numerator}</span>

          <span class="denominator">${denominator}</span>
        </span>
      `;
    }
    
    fractionHTML += '</span>';
    return fractionHTML;
  }
  return option.text || option;
}

// Also update the displayResults function to properly handle HTML content
// Replace the section where you build the pageDiv content with this:

function displayResults() {
  window.location.href = './graph.html'

  // Calculate the score
  score = Ansgiven.reduce((total, answer, index) => {
    var currentQuestion = questions[index]
    var isCorrect = false

    if (currentQuestion.input && Array.isArray(currentQuestion.input)) {
      // Handle input type questions
      if (
        answer &&
        Array.isArray(answer) &&
        Array.isArray(currentQuestion.answer)
      ) {
        isCorrect = currentQuestion.answer.every((correctAnswer, idx) => {
          return (
            answer[idx] &&
            answer[idx].toLowerCase().trim() ===
              correctAnswer.toLowerCase().trim()
          )
        })
      }
    } else {
      // Handle regular option-based questions
      isCorrect = answer === currentQuestion.answer
    }

    return isCorrect ? total + 1 : total
  }, 0)

  // Save score and completion status to local storage
  saveToLocalStorage(topicName + '_score', score)
  saveToLocalStorage(topicName + '_completed', 'true') // Mark topic as completed

  var percentage = (score / count) * 100
  var progressBarColor = ''
  var feedbackMessage = ''

  // Save report content to local storage
  var home =
    "<a href='./graph.html'><b class='btn btn-success next-btn-progress'>Click here to View Report</b></a><br>"
  var content = home
  saveToLocalStorage(topicName + '_results_content', content)

  var questionsPerPage = 5
  var numberOfPages = Math.ceil(questions.length / questionsPerPage)
  var questionContent = ''
  var paginationControls = ''

  // Iterate through the pages of questions
  for (var page = 0; page < numberOfPages; page++) {
    var start = page * questionsPerPage
    var end = Math.min(start + questionsPerPage, questions.length)
    var pageDiv =
      "<div class='question-page' style='display: " +
      (page === 0 ? 'block' : 'none') +
      ";'><h2>Page " +
      (page + 1) +
      '</h2>'

    for (var j = start; j < end; j++) {
      var quesgroup = questions[j]
      
      // Handle question display - format fractions in questions
      var questionDisplay = ''
      if (Array.isArray(quesgroup.question)) {
        questionDisplay = quesgroup.question.map(part => {
          if (typeof part === 'string') {
            return part
          } else if (part.fraction) {
            return formatFractionForDisplay(part)
          }
          return part
        }).join('')
      } else {
        questionDisplay = quesgroup.question
      }

      // Add question image if available
      var questionImageContent = ''
      if (quesgroup.image) {
        questionImageContent =
          "<br><img src='" +
          quesgroup.image +
          "' alt='Question Image' style='max-width: 300px; max-height: 200px; object-fit: contain; border-radius: 8px; margin: 10px 0;'><br>"
      }

      var ansContent = ''
      var givenContent = ''

      if (quesgroup.input && Array.isArray(quesgroup.input)) {
        // Handle input type questions
        var correctAnswers = quesgroup.answer || []
        ansContent = correctAnswers.join(', ')

        var givenAnswers = Ansgiven[j]
        if (givenAnswers && Array.isArray(givenAnswers)) {
          var isCorrect = correctAnswers.every((correctAnswer, idx) => {
            return (
              givenAnswers[idx] &&
              givenAnswers[idx].toLowerCase().trim() ===
                correctAnswer.toLowerCase().trim()
            )
          })
          givenContent =
            "<span style='color: " +
            (isCorrect ? 'inherit' : 'red') +
            ";'>" +
            givenAnswers.join(', ') +
            '</span>'
        } else {
          givenContent = "<span style='color:red'>Not Answered</span>"
        }
      } else {
        // Handle regular option-based questions
        var ans = questions[j].options[questions[j].answer]
        var givenAnswer =
          Ansgiven[j] !== undefined ? questions[j].options[Ansgiven[j]] : null

        // Display the correct answer - handle fractions
        if (ans.image) {
          ansContent = "<img src='" +
            ans.image +
            "' alt='Answer Image' style='width: 120px; height: 50px;'>"
        } else if (ans.fraction) {
          ansContent = formatFractionForDisplay(ans)
        } else {
          ansContent = getOptionLabel(ans)
        }

        // Display the given answer - handle fractions and apply red color if incorrect
        if (givenAnswer) {
          var isCorrect = Ansgiven[j] === questions[j].answer
          if (givenAnswer.image) {
            givenContent = "<img src='" +
              givenAnswer.image +
              "' alt='Given Answer Image' style='width: 120px; height: 50px;" +
              (isCorrect ? '' : ' border: 2px solid red;') +
              "'>"
          } else if (givenAnswer.fraction) {
            var fractionHTML = formatFractionForDisplay(givenAnswer)
            givenContent = "<span style='color: " +
              (isCorrect ? 'inherit' : 'red') +
              ";'>" +
              fractionHTML +
              '</span>'
          } else {
            givenContent = "<span style='color: " +
              (isCorrect ? 'inherit' : 'red') +
              ";'>" +
              getOptionLabel(givenAnswer) +
              '</span>'
          }
        } else {
          givenContent = "<span style='color:red'>Not Answered</span>"
        }
      }

      var num = j + 1
      pageDiv +=
        'Q.' +
        num +
        ' ' +
        questionDisplay +
        questionImageContent +
        '<br>' +
        'Correct Answer: ' +
        ansContent +
        '<br>' +
        'Answer Given: ' +
        givenContent +
        '<br><br>'
    }

    pageDiv += '</div>'
    questionContent += pageDiv
  }

  // Pagination controls
  paginationControls =
    "<div class='pagination-controls' style='text-align: center; margin-top: 20px;'>"
  for (var page = 0; page < numberOfPages; page++) {
    paginationControls +=
      "<button class='btnOption btn btn-default' onclick='showPage(" +
      page +
      ")'>" +
      (page + 1) +
      '</button> '
  }
  paginationControls += '</div>'

  // Save question content to local storage
  saveToLocalStorage(topicName + '_question_content', questionContent)

  // Hide unnecessary elements
  document.getElementById('picdiv').innerHTML = ''
  document.getElementById('picdiv').style.display = 'none'
  document.getElementById('questiondiv').style.display = 'none'
  document.getElementById('nextbtn').style.textAlign = 'center'

  // Play confetti animation
  confetti({
    particleCount: 200,
    spread: 70,
    origin: { y: 0.6 }
  })

  // Play well-done sound
  var sound = new Audio('./assests/sounds/well-done.mp3')
  sound.play()
}

function showPage (page) {
  var pages = document.querySelectorAll('.question-page')
  pages.forEach((p, index) => {
    p.style.display = index === page ? 'block' : 'none'
  })
}

function checkAnswer () {
  submitSound.play()
  saveCurrentAnswer()
  document.getElementById('subbtn').style.display = 'none'
  document.getElementById('nextbtn').style.display = 'inline-block'

  // Update button styles after submitting answer
  updateButtonStyles()
}

function abc (x) {
  // Save the current answer before changing questions
  saveCurrentAnswer()
  i = x - 1
  loadQuestion(i)
  document.getElementById('result').innerHTML = ''
  document.getElementById('subbtn').style.display = 'inline-block'
  document.getElementById('nextbtn').style.display = 'none'

  // Update button styles and visibility
  updateButtonStyles()
}

function updateButtonVisibility() {
  var currentQuestion = questions[i];
  var hasAnswer = false;

  if (currentQuestion.input && Array.isArray(currentQuestion.input)) {
    // Check both inline and table input fields
    var inputs = document.querySelectorAll('.answer-input, .table-answer-input');
    inputs.forEach(function(input) {
      if (input.value.trim() !== '') {
        hasAnswer = true;
      }
    });
  } else {
    var selectedAnswer = document.querySelector('input[name="answer"]:checked');
    hasAnswer = selectedAnswer !== null;
  }

  if (hasAnswer) {
    document.getElementById('subbtn').style.display = 'inline-block';
    document.getElementById('nextbtn').style.display = 'none';
  } else {
    document.getElementById('subbtn').style.display = 'none';
    document.getElementById('nextbtn').style.display = 'none';
  }
}

function updateButtonStyles () {
  var buttonContainer = document.getElementById('buttonContainer')

  if (buttonContainer) {
    var buttons = buttonContainer.getElementsByTagName('button')

    // Remove all styling classes from buttons
    for (var j = 0; j < buttons.length; j++) {
      buttons[j].classList.remove(
        'answered-btn',
        'current-btn',
        'unanswered-btn'
      )
    }

    // Apply styles based on question status
    for (var j = 0; j < buttons.length; j++) {
      var hasValidAnswer = false
      var answer = Ansgiven[j]

      if (Array.isArray(answer)) {
        // For input type questions, check if any input has content
        hasValidAnswer = answer.some(val => val && val.trim() !== '')
      } else {
        // For option type questions
        hasValidAnswer = answer !== null && answer !== undefined
      }

      if (j === i) {
        // Current question - simple/default styling (no special class)
        // Just keep the default btnButton styling
      } else if (hasValidAnswer) {
        // Submitted questions - green
        buttons[j].classList.add('answered-btn')
      } else {
        // Not submitted questions - yellow
        buttons[j].classList.add('unanswered-btn')
      }
    }
  } else {
    console.error('Button container not found')
  }
}

function updateButtonText () {
  var nextButton = document.getElementById('nextbtn')
  if (i === count - 1) {
    nextButton.innerHTML = 'FINISH TEST'
    nextButton.onclick = function () {
      newques() // Calls newques which will hide buttonContainer
    }
  } else {
    nextButton.innerHTML = 'Next'
  }
}
