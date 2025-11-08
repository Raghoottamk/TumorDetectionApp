import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../App';
import './HomePage.css';

// Section components
const HeroSection = () => {
  const { token } = useAuth();
  const navigate = useNavigate();
  
  return (
    <section className="hero">
      <div className="hero__content">
        <img 
          src="/Logo.png" 
          alt="Brain Tumor AI Logo" 
          style={{
            width: '120px',
            height: '120px',
            borderRadius: '50%',
            marginBottom: '2rem'
          }}
        />
        <h1 className="hero__title">AI-Driven Framework for MRI-Based Brain Pathology Classification</h1>
        <p className="hero__tagline">Automating Brain Tumor Detection using Deep Learning and Transfer Learning</p>
        <p className="hero__abstract">
          MRI plays a vital role in diagnosing brain disorders, but manual interpretation can be slow and error-prone. 
          This AI-driven framework automates MRI-based brain tumor classification using VGG16 transfer learning, 
          achieving 96.5% accuracy and 0.99 AUC across four tumor classes.
        </p>
        <div className="hero__cta">
          {token ? (
            <Link to="/results" className="btn btn--primary">View Model Results</Link>
          ) : (
            <>
              <Link to="/login" className="btn btn--primary">Try Demo</Link>
              <Link to="/login" className="btn btn--secondary">View Model Results</Link>
            </>
          )}
        </div>
      </div>
    </section>
  );
};

const AboutSection = () => (
  <section className="about" id="about">
    <h2>About the Project</h2>
    <div className="about__grid">
      <div className="about__card">
        <h3>Objective</h3>
        <p>
          Develop an AI system capable of detecting brain tumors (Glioma, Meningioma, 
          Pituitary Tumor, and No Tumor) from MRI scans with high reliability and minimal 
          human intervention.
        </p>
      </div>
      <div className="about__card">
        <h3>Motivation</h3>
        <p>
          Manual MRI diagnosis is time-consuming and prone to variability among radiologists. 
          AI ensures faster, consistent, and more accurate predictions.
        </p>
      </div>
      <div className="about__card about__card--wide">
        <h3>Dataset Overview</h3>
        <ul className="about__list">
          <li>Kaggle Brain MRI dataset</li>
          <li>7,023 labeled images</li>
          <li>Train/validation/test split: 70/10/20</li>
          <li>Preprocessing: resizing (224×224), normalization, augmentation</li>
        </ul>
      </div>
    </div>
  </section>
);

const ModelSection = () => (
  <section className="model" id="model">
    <h2>Model Architecture</h2>
    <div className="model__content">
      <div className="model__info">
        <h3>Base Model: VGG16</h3>
        <div className="model__layers">
          <h4>Custom Layers:</h4>
          <ul>
            <li>Flatten</li>
            <li>Dense (256, ReLU)</li>
            <li>Dropout (0.5)</li>
            <li>Dense (4, Softmax)</li>
          </ul>
        </div>
      </div>
      <div className="model__strategy">
        <h3>Training Strategy</h3>
        <ul>
          <li>Stage 1: Freeze VGG16 base (feature extraction)</li>
          <li>Stage 2: Fine-tune last convolutional block</li>
          <li>Optimizer: Adam (lr = 1e-4 → 1e-5)</li>
          <li>EarlyStopping, ModelCheckpoint used</li>
          <li>Epochs: ~14 to converge</li>
        </ul>
      </div>
      <div className="model__flow">
        <h3>Processing Flow</h3>
        <div className="flow-diagram">
          <span>Image Upload</span>
          <span className="arrow">→</span>
          <span>Preprocessing</span>
          <span className="arrow">→</span>
          <span>VGG16</span>
          <span className="arrow">→</span>
          <span>Classification</span>
        </div>
      </div>
    </div>
  </section>
);

const PerformanceSection = () => (
  <section className="performance" id="performance">
    <h2>Performance Dashboard</h2>
    <div className="metrics-grid">
      <div className="metric-card">
        <h4>Accuracy</h4>
        <div className="metric-value">96.5%</div>
      </div>
      <div className="metric-card">
        <h4>Precision</h4>
        <div className="metric-value">0.96</div>
      </div>
      <div className="metric-card">
        <h4>Recall</h4>
        <div className="metric-value">0.96</div>
      </div>
      <div className="metric-card">
        <h4>F1-Score</h4>
        <div className="metric-value">0.96</div>
      </div>
      <div className="metric-card">
        <h4>AUC</h4>
        <div className="metric-value">0.99</div>
      </div>
    </div>
    <div className="observations">
      <h3>Key Observations</h3>
      <ul>
        <li>Minimal confusion between classes (&lt;3%)</li>
        <li>Most confusion between Glioma and Meningioma</li>
        <li>High stability and generalization</li>
      </ul>
    </div>
  </section>
);

const ResultsSection = () => (
  <section className="results" id="results">
    <h2>Results and Discussion</h2>
    <div className="results__content">
      <p className="results__summary">
        The VGG16-based model achieves near-clinical accuracy, effectively distinguishing 
        tumor types with strong generalization and minimal overfitting. Fast inference 
        (~3 seconds per image) makes it practical for deployment in hospitals and 
        tele-radiology systems.
      </p>
      <div className="results__limitations">
        <h3>Limitations</h3>
        <ul>
          <li>Dependence on single-sequence (T1-weighted) MRI</li>
          <li>Limited dataset diversity</li>
          <li>Further potential in multimodal MRI (T2, FLAIR) and 3D volumetric CNNs</li>
        </ul>
      </div>
    </div>
  </section>
);

const FutureSection = () => (
  <section className="future" id="future">
    <h2>Future Work</h2>
    <div className="future__grid">
      <div className="future__card">
        <h3>Multimodal Integration</h3>
        <p>Add multimodal MRI (T2, FLAIR, DWI)</p>
      </div>
      <div className="future__card">
        <h3>Advanced Analysis</h3>
        <p>3D volumetric CNN analysis</p>
      </div>
      <div className="future__card">
        <h3>Architecture Updates</h3>
        <p>Integrate EfficientNet/Transformer-based architectures</p>
      </div>
      <div className="future__card">
        <h3>Deployment</h3>
        <p>Cloud/mobile deployment for remote diagnosis</p>
      </div>
      <div className="future__card">
        <h3>Continuous Learning</h3>
        <p>Continuous learning with new hospital data</p>
      </div>
    </div>
  </section>
);

const HomePage = () => {
  return (
    <div className="home">
      <HeroSection />
      <AboutSection />
      <ModelSection />
      <PerformanceSection />
      <ResultsSection />
      <FutureSection />
    </div>
  );
};

export default HomePage;